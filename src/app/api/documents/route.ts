import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const matterId = searchParams.get("matterId");
  const category = searchParams.get("category");

  const documents = await prisma.document.findMany({
    where: {
      ...(matterId ? { matterId } : {}),
      ...(category ? { category } : {}),
    },
    include: {
      uploadedBy: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(documents);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const matterId = formData.get("matterId") as string;
  const category = formData.get("category") as string;
  const name = formData.get("name") as string;
  const description = formData.get("description") as string | null;
  const taxYear = formData.get("taxYear") as string | null;
  const docDate = formData.get("docDate") as string | null;

  if (!file || !matterId || !category) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const uploadDir = path.join(process.cwd(), "uploads", matterId, category);
  await mkdir(uploadDir, { recursive: true });

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const safeFileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const filePath = path.join(uploadDir, safeFileName);
  await writeFile(filePath, buffer);

  const doc = await prisma.document.create({
    data: {
      matterId,
      category,
      name: name || file.name,
      description: description || undefined,
      filePath: `/uploads/${matterId}/${category}/${safeFileName}`,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      taxYear: taxYear || undefined,
      docDate: docDate ? new Date(docDate) : undefined,
      uploadedById: session.user.id,
    },
    include: { uploadedBy: { select: { id: true, name: true } } },
  });

  return NextResponse.json(doc, { status: 201 });
}
