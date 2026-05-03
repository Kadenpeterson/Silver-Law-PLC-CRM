import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { generateMatterNumber } from "@/lib/utils";

const matterSchema = z.object({
  title: z.string().min(1),
  type: z.string(),
  status: z.string().optional(),
  contactId: z.string(),
  assignedToId: z.string().optional().nullable(),
  taxYears: z.string().optional(),
  taxPeriods: z.string().optional(),
  irsIdNumber: z.string().optional(),
  irsOfficerName: z.string().optional(),
  irsOfficerPhone: z.string().optional(),
  irsOffice: z.string().optional(),
  irsUnit: z.string().optional(),
  retainerAmount: z.number().optional().nullable(),
  hourlyRate: z.number().optional().nullable(),
  openDate: z.string().optional(),
  description: z.string().optional(),
  priority: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") ?? "";
  const status = searchParams.get("status");
  const type = searchParams.get("type");
  const assignedToId = searchParams.get("assignedTo");

  const matters = await prisma.matter.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(type ? { type } : {}),
      ...(assignedToId ? { assignedToId } : {}),
      ...(search ? {
        OR: [
          { title: { contains: search } },
          { matterNumber: { contains: search } },
          { irsIdNumber: { contains: search } },
          { contact: { firstName: { contains: search } } },
          { contact: { lastName: { contains: search } } },
          { contact: { businessName: { contains: search } } },
        ],
      } : {}),
    },
    include: {
      contact: true,
      assignedTo: { select: { id: true, name: true } },
      _count: { select: { documents: true, deadlines: true, tasks: true } },
    },
    orderBy: { openDate: "desc" },
  });

  return NextResponse.json(matters);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = matterSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const count = await prisma.matter.count();
  const matterNumber = generateMatterNumber(count + 1);

  const matter = await prisma.matter.create({
    data: {
      ...parsed.data,
      matterNumber,
      createdById: session.user.id,
      openDate: parsed.data.openDate ? new Date(parsed.data.openDate) : new Date(),
    },
    include: { contact: true, assignedTo: true },
  });

  return NextResponse.json(matter, { status: 201 });
}
