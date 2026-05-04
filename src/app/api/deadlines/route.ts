import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const deadlineSchema = z.object({
  matterId: z.string(),
  type: z.string(),
  title: z.string().min(1),
  description: z.string().optional(),
  dueDate: z.string(),
  reminderDate: z.string().optional(),
  taxYear: z.string().optional(),
  period: z.string().optional(),
  isCritical: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const matterId = searchParams.get("matterId");
  const filter = searchParams.get("filter");

  const now = new Date();
  const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const deadlines = await prisma.deadline.findMany({
    where: {
      ...(matterId ? { matterId } : {}),
      ...(filter === "overdue" ? { isCompleted: false, dueDate: { lt: now } } : {}),
      ...(filter === "upcoming" ? { isCompleted: false, dueDate: { gte: now, lte: thirtyDays } } : {}),
      ...(filter === "active" ? { isCompleted: false } : {}),
    },
    include: {
      matter: { include: { contact: true } },
    },
    orderBy: { dueDate: "asc" },
  });

  return NextResponse.json(deadlines);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = deadlineSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const deadline = await prisma.deadline.create({
    data: {
      ...parsed.data,
      dueDate: new Date(parsed.data.dueDate),
      reminderDate: parsed.data.reminderDate ? new Date(parsed.data.reminderDate) : undefined,
    },
    include: { matter: { include: { contact: true } } },
  });

  return NextResponse.json(deadline, { status: 201 });
}
