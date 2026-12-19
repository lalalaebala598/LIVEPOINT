import { NextResponse } from "next/server";

const SOURCES: Record<string, string> = {
  "golovatogo-crossing": "https://www.geocam.ru/online/krasnodar-webcam/",
  "vostochnokruglikovskaya-30": "https://www.geocam.ru/online/vk-30/",
  "ozon-arena": "https://www.geocam.ru/online/ozon/",
  "kazachya-fountain": "https://www.geocam.ru/online/kazachya-sq/",
  "powernet-panorama": "https://www.geocam.ru/online/v-kruglikovskaya/",
  "powernet-office": "https://www.geocam.ru/online/powernet/",
  "smolensky-courtyard": "https://www.geocam.ru/online/smolenskiy/",
  "dodo-stavropolskaya": "https://www.geocam.ru/online/stavropolskaya-st/",
  "mozaika-stepnaya": "https://www.geocam.ru/online/rc-mozaika/",
  "dfm-studio": "https://www.geocam.ru/online/dfm106/",
  "dodo-sbs": "https://www.geocam.ru/online/dodo-sbs/",
  "dfm-quests": "https://www.geocam.ru/online/dfm-106/",
  "dfm-oz-mall": "https://www.geocam.ru/online/dfm-oz-mall/",
  "sormovskaya-shop": "https://www.geocam.ru/online/shtukatur-krasnodar/"
};

const ALLOWED_EMBED_HOSTS = new Set([
  "open.ivideon.com", "rtsp.ru", "rtsp.me", "www.rtsp.me",
  "www.kubzsk.ru", "kubzsk.ru", "powernet.com.ru", "cam.powernet.com.ru", "live.powernet.com.ru",
  "dodopizza.ru", "www.dodopizza.ru", "dfm106.ru", "www.dfm106.ru",
  "ipcamlive.com", "www.ipcamlive.com", "v.angelcam.com",
  "www.youtube.com", "www.youtube-nocookie.com", "player.vimeo.com"
]);

function decodeHtml(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&#x2F;/gi, "/")
    .replace(/&#47;/g, "/")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

async function probePublishedEmbed(url: string): Promise<boolean> {
  // A published page can contain a stale iframe URL. Check the actual player
  // endpoint before putting it into the user's page. Never proxy or rewrite it.
  try {
    let response = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      headers: { "User-Agent": "LIVEPOINT public-camera-check/1.0" },
      signal: AbortSignal.timeout(5000),
      cache: "no-store"
    });
    if (response.status === 405 || response.status === 501) {
      response = await fetch(url, {
        method: "GET",
        redirect: "follow",
        headers: { "User-Agent": "LIVEPOINT public-camera-check/1.0", "Range": "bytes=0-0" },
        signal: AbortSignal.timeout(5000),
        cache: "no-store"
      });
      await response.body?.cancel();
    }
    return response.ok;
  } catch {
    return false;
  }
}

function findPublishedEmbed(html: string): string | null {
  const normalized = decodeHtml(html).replace(/\\\//g, "/");
  const matches = [
    ...normalized.matchAll(/<(?:iframe|embed)[^>]+(?:src|data-src)\s*=\s*["']([^"'<>]+)["']/gi),
    ...normalized.matchAll(/(?:src|embedUrl|embed_url)\s*[:=]\s*["'](https?:[^"'<>]+)["']/gi)
  ];
  for (const match of matches) {
    try {
      const url = new URL(match[1].trim(), "https://www.geocam.ru");
      if (url.protocol === "https:" && ALLOWED_EMBED_HOSTS.has(url.hostname.toLowerCase())) return url.toString();
    } catch { /* ignore malformed source markup */ }
  }
  return null;
}

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const source = SOURCES[id];
  if (!source) return NextResponse.json({ error: "Unknown camera" }, { status: 404 });

  try {
    const response = await fetch(source, {
      headers: { "User-Agent": "LIVEPOINT public-camera-embed-resolver/1.0", "Accept": "text/html" },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) return NextResponse.json({ embedUrl: null, reason: "source-unavailable" }, { status: 200 });
    const html = await response.text();
    const candidate = findPublishedEmbed(html);
    const available = candidate ? await probePublishedEmbed(candidate) : false;
    const embedUrl = available ? candidate : null;
    return NextResponse.json(
      {
        embedUrl,
        reason: !candidate ? "no-published-embed" : available ? "published-player-reachable" : "published-player-unavailable"
      },
      { headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300" } }
    );
  } catch {
    return NextResponse.json({ embedUrl: null, reason: "source-unreachable" }, { status: 200 });
  }
}
