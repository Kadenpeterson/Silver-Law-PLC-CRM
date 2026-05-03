import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateSchema = z.object({
  type: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  reminderDate: z.string().optional().nullable(),
  taxYear: z.string().optional(),
  period: z.string().optional(),
  isCritical: z.boolean().optional(),
  isCompleted: z.boolean().optional(),
  completedNote: z.string().optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const data: Record<string, unknown> = { ...parsed.data };
  if (data.dueDate) data.dueDate = new Date(data.dueDate as string);
  if (data.reminderDate) data.reminderDate = new Date(data.reminderDate as string);
  if (data.isCompleted) data.completedAt = new Date();

  const deadline = await prisma.deadline.update({ where: { id }, data });
  return NextResponse.json(deadline);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  await prisma.deadline.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
