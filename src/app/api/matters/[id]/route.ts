import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  type: z.string().optional(),
  status: z.string().optional(),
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
  closeDate: z.string().optional().nullable(),
  description: z.string().optional(),
  resolution: z.string().optional(),
  priority: z.string().optional(),
});

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const matter = await prisma.matter.findUnique({
    where: { id },
    include: {
      contact: { include: { referralSource: true } },
      assignedTo: true,
      createdBy: true,
      documents: { orderBy: { createdAt: "desc" } },
      deadlines: { orderBy: { dueDate: "asc" } },
      tasks: {
        include: { assignedTo: true },
        orderBy: { dueDate: "asc" },
      },
      notes: {
        include: { author: true },
        orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
      },
      communications: {
        include: { createdBy: true },
        orderBy: { date: "desc" },
      },
      taxYearEntries: true,
    },
  });

  if (!matter) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(matter);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const data = { ...parsed.data } as Record<string, unknown>;
  if (data.closeDate) data.closeDate = new Date(data.closeDate as string);

  const matter = await prisma.matter.update({ where: { id }, data });
  return NextResponse.json(matter);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  await prisma.matter.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
