import { NextRequest, NextResponse } from "next/server";
import { getCardById } from "@/lib/scryfall";
import { prisma } from "@/lib/prisma";
import { scryfallCardToDb } from "@/lib/scryfall";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    // Try DB cache first
    const cached = await prisma.card.findUnique({ where: { scryfallId: id } });
    const cacheAge = cached?.updatedAt
      ? Date.now() - new Date(cached.updatedAt).getTime()
      : Infinity;

    if (cached && cacheAge < 1000 * 60 * 60) {
      return NextResponse.json(cached);
    }

    const card = await getCardById(id);
    if (!card) return NextResponse.json({ error: "Card not found" }, { status: 404 });

    // Upsert into DB cache
    const data = scryfallCardToDb(card);
    const upserted = await prisma.card.upsert({
      where: { scryfallId: id },
      create: data,
      update: data,
    });

    return NextResponse.json(upserted, {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200" },
    });
  } catch (err) {
    console.error("[GET /api/cards/:id]", err);
    return NextResponse.json({ error: "Failed to fetch card" }, { status: 500 });
  }
}
