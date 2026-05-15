import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();

  try {
    const entry = await prisma.collectionCard.findUnique({
      where: { id },
      include: { collection: { select: { user: { select: { clerkId: true } } } } },
    });

    if (!entry) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (entry.collection.user.clerkId !== clerkId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updated = await prisma.collectionCard.update({
      where: { id },
      data: {
        quantity: body.quantity ?? undefined,
        foilQuantity: body.foilQuantity ?? undefined,
        condition: body.condition ?? undefined,
        language: body.language ?? undefined,
        purchasePrice: body.purchasePrice ?? undefined,
        notes: body.notes ?? undefined,
      },
      include: { card: true },
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error("[PATCH /api/collection/:id]", err);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  try {
    const entry = await prisma.collectionCard.findUnique({
      where: { id },
      include: { collection: { select: { user: { select: { clerkId: true } } } } },
    });

    if (!entry) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (entry.collection.user.clerkId !== clerkId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.collectionCard.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[DELETE /api/collection/:id]", err);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
