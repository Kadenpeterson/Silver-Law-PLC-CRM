import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const taskSchema = z.object({
  matterId: z.string().optional().nullable(),
  assignedToId: z.string().optional().nullable(),
  title: z.string().min(1),
  description: z.string().optional(),
  dueDate: z.string().optional().nullable(),
  priority: z.string().optional(),
  status: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const matterId = searchParams.get("matterId");
  const assignedToId = searchParams.get("assignedTo");
  const status = searchParams.get("status");

  const tasks = await prisma.task.findMany({
    where: {
      ...(matterId ? { matterId } : {}),
      ...(assignedToId ? { assignedToId } : {}),
      ...(status ? { status } : { status: { notIn: ["COMPLETED", "CANCELLED"] } }),
    },
    include: {
      matter: { include: { contact: true } },
      assignedTo: { select: { id: true, name: true } },
      createdBy: { select: { id: true, name: true } },
    },
    orderBy: [{ priority: "desc" }, { dueDate: "asc" }],
  });

  return NextResponse.json(tasks);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = taskSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const task = await prisma.task.create({
    data: {
      ...parsed.data,
      createdById: session.user.id,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : undefined,
    },
    include: {
      matter: { include: { contact: true } },
      assignedTo: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json(task, { status: 201 });
}
