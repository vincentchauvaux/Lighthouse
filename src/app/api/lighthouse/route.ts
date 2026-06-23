import { NextRequest, NextResponse } from "next/server";
import {
  buildPsiUrl,
  parsePsiResponse,
} from "@/lib/pagespeed";
import { fetchWithRetry, pagespeedQueue } from "@/lib/pagespeed-queue";
import type { DeviceStrategy } from "@/types/site";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const url = searchParams.get("url");
  const strategy = searchParams.get("strategy") as DeviceStrategy | null;
  const siteId = searchParams.get("siteId") ?? "";

  if (!url || !strategy) {
    return NextResponse.json(
      { error: "Les paramètres url et strategy sont requis." },
      { status: 400 },
    );
  }

  if (strategy !== "mobile" && strategy !== "desktop") {
    return NextResponse.json(
      { error: "Strategy doit être mobile ou desktop." },
      { status: 400 },
    );
  }

  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return NextResponse.json(
        { error: "URL invalide." },
        { status: 400 },
      );
    }
  } catch {
    return NextResponse.json({ error: "URL invalide." }, { status: 400 });
  }

  const apiKey = process.env.PAGESPEED_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Clé API manquante. Définissez PAGESPEED_API_KEY dans .env.local.",
      },
      { status: 500 },
    );
  }

  try {
    const result = await pagespeedQueue.run(async () => {
      const psiUrl = buildPsiUrl(url, strategy, apiKey);
      const response = await fetchWithRetry(psiUrl);

      if (!response.ok) {
        const body = await response.text();
        if (response.status === 429) {
          throw new Error(
            "Quota API PageSpeed dépassé. Réessayez dans quelques minutes.",
          );
        }
        throw new Error(
          `Erreur PageSpeed (${response.status}): ${body.slice(0, 200)}`,
        );
      }

      const data = await response.json();
      return parsePsiResponse(data, siteId, url, strategy);
    });

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur inconnue.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
