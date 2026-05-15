import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { getCardById, scryfallCardToDb } from "@/lib/scryfall";

async function getOrCreateUser(clerkId: string) {
  return prisma.user.upsert({
    where: { clerkId },
    create: { clerkId, email: "" },
    update: {},
  });
}

async function getDefaultCollection(userId: string) {
  let col = await prisma.collection.findFirst({
    where: { userId, isDefault: true },
  });
  if (!col) {
    col = await prisma.collection.create({
      data: { userId, name: "My Collection", isDefault: true },
    });
  }
  return col;
}

export async function GET(req: NextRequest) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sort = req.nextUrl.searchParams.get("sort") ?? "addedAt";
  const dir = req.nextUrl.searchParams.get("dir") ?? "desc";
  const page = parseInt(req.nextUrl.searchParams.get("page") ?? "1", 10);
  const limit = parseInt(req.nextUrl.searchParams.get("limit") ?? "50", 10);
  const search = req.nextUrl.searchParams.get("q") ?? "";

  try {
    const user = await getOrCreateUser(clerkId);
    const collection = await getDefaultCollection(user.id);

    const where = {
      collectionId: collection.id,
      ...(search ? { card: { name: { contains: search, mode: "insensitive" as const } } } : {}),
    };

    const [cards, total] = await Promise.all([
      prisma.collectionCard.findMany({
        where,
        include: { card: true },
        orderBy: buildOrderBy(sort, dir),
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.collectionCard.count({ where }),
    ]);

    return NextResponse.json({ cards, total, page, limit });
  } catch (err) {
    console.error("[GET /api/collection]", err);
    return NextResponse.json({ error: "Failed to fetch collection" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { scryfallId, quantity = 1, foilQuantity = 0, condition = "NEAR_MINT", language = "en", purchasePrice, notes } = body;

    if (!scryfallId) return NextResponse.json({ error: "scryfallId required" }, { status: 400 });

    const user = await getOrCreateUser(clerkId);
    const collection = await getDefaultCollection(user.id);

    // Ensure card is cached in DB
    let card = await prisma.card.findUnique({ where: { scryfallId } });
    if (!card) {
      const sfCard = await getCardById(scryfallId);
      if (!sfCard) return NextResponse.json({ error: "Card not found" }, { status: 404 });
      card = await prisma.card.upsert({
        where: { scryfallId },
        create: scryfallCardToDb(sfCard),
        update: scryfallCardToDb(sfCard),
      });
    }

    const entry = await prisma.collectionCard.upsert({
      where: {
        collectionId_scryfallId_condition_language: {
          collectionId: collection.id,
          scryfallId,
          condition,
          language,
        },
      },
      create: { collectionId: collection.id, scryfallId, quantity, foilQuantity, condition, language, purchasePrice, notes },
      update: {
        quantity: { increment: quantity },
        foilQuantity: { increment: foilQuantity },
      },
      include: { card: true },
    });

    return NextResponse.json(entry, { status: 201 });
  } catch (err) {
    console.error("[POST /api/collection]", err);
    return NextResponse.json({ error: "Failed to add card" }, { status: 500 });
  }
}

function buildOrderBy(sort: string, dir: string) {
  const d = dir === "asc" ? "asc" : "desc";
  if (sort === "priceUsd" || sort === "priceUsdFoil" || sort === "name" || sort === "rarity" || sort === "setCode") {
    return { card: { [sort]: d } };
  }
  return { [sort]: d };
}
