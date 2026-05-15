import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

async function assertOwner(binderId: string, clerkId: string) {
  const binder = await prisma.binder.findUnique({
    where: { id: binderId },
    include: { user: { select: { clerkId: true } } },
  });
  if (!binder) return null;
  if (binder.user.clerkId !== clerkId) return null;
  return binder;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  try {
    const binder = await prisma.binder.findUnique({
      where: { id },
      include: {
        cards: {
          include: { collectionCard: { include: { card: true } } },
          orderBy: { position: "asc" },
        },
        _count: { select: { cards: true } },
      },
    });
    if (!binder) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(binder);
  } catch (err) {
    console.error("[GET /api/binders/:id]", err);
    return NextResponse.json({ error: "Failed to fetch binder" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const owned = await assertOwner(id, clerkId);
  if (!owned) return NextResponse.json({ error: "Not found or forbidden" }, { status: 404 });

  const { name, description, color, icon } = await req.json();
  const binder = await prisma.binder.update({
    where: { id },
    data: { name, description, color, icon },
    include: { _count: { select: { cards: true } } },
  });
  return NextResponse.json(binder);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const owned = await assertOwner(id, clerkId);
  if (!owned) return NextResponse.json({ error: "Not found or forbidden" }, { status: 404 });

  await prisma.binder.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
