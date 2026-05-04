import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const commSchema = z.object({
  matterId: z.string(),
  type: z.string(),
  direction: z.string(),
  party: z.string().default("IRS"),
  subject: z.string().min(1),
  summary: z.string().min(1),
  date: z.string(),
  irsForm: z.string().optional(),
  irsTrackingNumber: z.string().optional(),
  irsRepName: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const matterId = searchParams.get("matterId");

  const comms = await prisma.communication.findMany({
    where: { ...(matterId ? { matterId } : {}) },
    include: {
      matter: { include: { contact: true } },
      createdBy: { select: { id: true, name: true } },
    },
    orderBy: { date: "desc" },
  });

  return NextResponse.json(comms);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = commSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const comm = await prisma.communication.create({
    data: {
      ...parsed.data,
      date: new Date(parsed.data.date),
      createdById: session.user.id,
    },
    include: { createdBy: { select: { id: true, name: true } } },
  });

  return NextResponse.json(comm, { status: 201 });
}
