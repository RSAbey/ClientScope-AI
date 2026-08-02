import type { ExtractedPageData } from "@/types/research-agent";

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, " ")
    .trim();
}

function stripTags(html: string): string {
  return decodeEntities(html.replace(/<[^>]+>/g, " "));
}

/**
 * Research Result Parser — structured extraction from HTML.
 * No Maps / business scrapers — generic page intelligence only.
 */
export class ResearchResultParser {
  static parse(html: string, pageUrl: string, pageTitleFallback = ""): ExtractedPageData {
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch
      ? stripTags(titleMatch[1])
      : pageTitleFallback || "";

    const metaDescription =
      matchMeta(html, "description") ||
      matchMeta(html, "og:description") ||
      null;

    const headings: ExtractedPageData["headings"] = [];
    const headingRegex = /<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi;
    let headingMatch: RegExpExecArray | null;
    while ((headingMatch = headingRegex.exec(html)) !== null) {
      const text = stripTags(headingMatch[2]);
      if (text) {
        headings.push({ level: Number(headingMatch[1]), text });
      }
      if (headings.length >= 50) break;
    }

    const links: ExtractedPageData["links"] = [];
    const linkRegex = /<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
    let linkMatch: RegExpExecArray | null;
    while ((linkMatch = linkRegex.exec(html)) !== null) {
      const href = absoluteUrl(pageUrl, linkMatch[1].trim());
      const text = stripTags(linkMatch[2]) || href;
      if (href && !href.startsWith("javascript:")) {
        links.push({ href, text: text.slice(0, 200) });
      }
      if (links.length >= 100) break;
    }

    const images: ExtractedPageData["images"] = [];
    const imgRegex =
      /<img\b[^>]*src\s*=\s*["']([^"']+)["'][^>]*(?:alt\s*=\s*["']([^"']*)["'])?[^>]*>/gi;
    let imgMatch: RegExpExecArray | null;
    while ((imgMatch = imgRegex.exec(html)) !== null) {
      const src = absoluteUrl(pageUrl, imgMatch[1].trim());
      const alt = decodeEntities(imgMatch[2] || "");
      if (src) images.push({ src, alt });
      if (images.length >= 50) break;
    }

    // Alternate img with alt before src
    if (images.length === 0) {
      const altFirst =
        /<img\b[^>]*alt\s*=\s*["']([^"']*)["'][^>]*src\s*=\s*["']([^"']+)["'][^>]*>/gi;
      let m: RegExpExecArray | null;
      while ((m = altFirst.exec(html)) !== null) {
        images.push({
          src: absoluteUrl(pageUrl, m[2].trim()),
          alt: decodeEntities(m[1] || ""),
        });
        if (images.length >= 50) break;
      }
    }

    const uniqueLinks = dedupeBy(links, (l) => l.href);
    const uniqueImages = dedupeBy(images, (i) => i.src);

    return {
      url: pageUrl,
      title,
      metaDescription,
      headings,
      links: uniqueLinks,
      images: uniqueImages,
      stats: {
        headingCount: headings.length,
        linkCount: uniqueLinks.length,
        imageCount: uniqueImages.length,
        htmlLength: html.length,
      },
    };
  }
}

function matchMeta(html: string, name: string): string | null {
  const patterns = [
    new RegExp(
      `<meta[^>]+(?:name|property)\\s*=\\s*["']${name}["'][^>]+content\\s*=\\s*["']([^"']*)["'][^>]*>`,
      "i"
    ),
    new RegExp(
      `<meta[^>]+content\\s*=\\s*["']([^"']*)["'][^>]+(?:name|property)\\s*=\\s*["']${name}["'][^>]*>`,
      "i"
    ),
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return decodeEntities(match[1]);
  }
  return null;
}

function absoluteUrl(base: string, href: string): string {
  try {
    return new URL(href, base).toString();
  } catch {
    return href;
  }
}

function dedupeBy<T>(items: T[], key: (item: T) => string): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    const k = key(item);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(item);
  }
  return out;
}
