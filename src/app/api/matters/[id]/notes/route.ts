import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const { content, isPinned } = await req.json();
  if (!content) return NextResponse.json({ error: "Content required" }, { status: 400 });

  const note = await prisma.matterNote.create({
    data: { matterId: id, content, isPinned: isPinned ?? false, authorId: session.user.id },
    include: { author: { select: { id: true, name: true } } },
  });

  return NextResponse.json(note, { status: 201 });
}
