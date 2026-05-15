import { NextRequest, NextResponse } from "next/server";
import { searchCards } from "@/lib/scryfall";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  const page = parseInt(req.nextUrl.searchParams.get("page") ?? "1", 10);

  if (!q.trim()) {
    return NextResponse.json({ data: [], total_cards: 0, has_more: false });
  }

  try {
    const results = await searchCards(q, page);
    return NextResponse.json(results ?? { data: [], total_cards: 0, has_more: false }, {
      headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" },
    });
  } catch {
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
