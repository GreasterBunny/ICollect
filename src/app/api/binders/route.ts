import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

async function getOrCreateUser(clerkId: string) {
  return prisma.user.upsert({
    where: { clerkId },
    create: { clerkId, email: "" },
    update: {},
  });
}

export async function GET() {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const user = await getOrCreateUser(clerkId);
    const binders = await prisma.binder.findMany({
      where: { userId: user.id },
      include: { _count: { select: { cards: true } } },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json(binders);
  } catch (err) {
    console.error("[GET /api/binders]", err);
    return NextResponse.json({ error: "Failed to fetch binders" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { name, description, type = "BINDER", color, icon } = await req.json();
    if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 });

    const user = await getOrCreateUser(clerkId);
    const binder = await prisma.binder.create({
      data: { userId: user.id, name, description, type, color, icon },
      include: { _count: { select: { cards: true } } },
    });
    return NextResponse.json(binder, { status: 201 });
  } catch (err) {
    console.error("[POST /api/binders]", err);
    return NextResponse.json({ error: "Failed to create binder" }, { status: 500 });
  }
}
