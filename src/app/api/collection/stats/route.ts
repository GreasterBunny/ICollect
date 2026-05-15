import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) return NextResponse.json({ totalCards: 0, totalValue: 0, uniqueCards: 0, topCards: [], recentCards: [] });

    const collection = await prisma.collection.findFirst({
      where: { userId: user.id, isDefault: true },
    });
    if (!collection) return NextResponse.json({ totalCards: 0, totalValue: 0, uniqueCards: 0, topCards: [], recentCards: [] });

    const [allCards, topCards, recentCards] = await Promise.all([
      prisma.collectionCard.findMany({
        where: { collectionId: collection.id },
        include: { card: { select: { priceUsd: true, priceUsdFoil: true } } },
      }),
      prisma.collectionCard.findMany({
        where: { collectionId: collection.id },
        include: { card: true },
        orderBy: { card: { priceUsd: "desc" } },
        take: 10,
      }),
      prisma.collectionCard.findMany({
        where: { collectionId: collection.id },
        include: { card: true },
        orderBy: { addedAt: "desc" },
        take: 10,
      }),
    ]);

    const totalCards = allCards.reduce((sum, c) => sum + c.quantity + c.foilQuantity, 0);
    const uniqueCards = allCards.length;
    const totalValue = allCards.reduce((sum, c) => {
      const price = parseFloat(String(c.card.priceUsd ?? 0));
      const foilPrice = parseFloat(String(c.card.priceUsdFoil ?? 0));
      return sum + price * c.quantity + foilPrice * c.foilQuantity;
    }, 0);

    return NextResponse.json({ totalCards, totalValue, uniqueCards, topCards, recentCards }, {
      headers: { "Cache-Control": "private, max-age=60" },
    });
  } catch (err) {
    console.error("[GET /api/collection/stats]", err);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
