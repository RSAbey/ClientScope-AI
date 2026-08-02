import type { ExtractedWebsite } from "@/types/lead-extraction";
import {
  absoluteUrl,
  extractHrefs,
  flattenJsonLd,
  getJsonLdBlocks,
  getMeta,
} from "@/modules/lead-extraction/utils/dom";

/** Website Extractor — canonical, og:url, JSON-LD url, page URL. */
export class WebsiteExtractor {
  static extract(html: string, pageUrl: string): ExtractedWebsite {
    const canonical = html.match(
      /<link[^>]+rel\s*=\s*["']canonical["'][^>]+href\s*=\s*["']([^"']+)["'][^>]*>/i
    ) || html.match(
      /<link[^>]+href\s*=\s*["']([^"']+)["'][^>]+rel\s*=\s*["']canonical["'][^>]*>/i
    );
    if (canonical?.[1]) {
      return {
        website: normalizeSite(absoluteUrl(pageUrl, canonical[1])),
        confidence: 0.95,
        source: "canonical",
      };
    }

    const ogUrl = getMeta(html, "og:url");
    if (ogUrl) {
      return {
        website: normalizeSite(absoluteUrl(pageUrl, ogUrl)),
        confidence: 0.88,
        source: "og:url",
      };
    }

    const nodes = flattenJsonLd(getJsonLdBlocks(html));
    for (const node of nodes) {
      const url = typeof node.url === "string" ? node.url : null;
      if (url && /^https?:\/\//i.test(url)) {
        return {
          website: normalizeSite(url),
          confidence: 0.85,
          source: "json-ld-url",
        };
      }
    }

    if (pageUrl && /^https?:\/\//i.test(pageUrl)) {
      return {
        website: normalizeSite(pageUrl),
        confidence: 0.7,
        source: "page-url",
      };
    }

    const links = extractHrefs(html, pageUrl);
    const external = links.find(
      (l) =>
        /^https?:\/\//i.test(l.href) &&
        !/facebook|twitter|instagram|linkedin|youtube|tiktok/i.test(l.href)
    );
    if (external) {
      return {
        website: normalizeSite(external.href),
        confidence: 0.4,
        source: "first-external-link",
      };
    }

    return { website: null, confidence: 0, source: "none" };
  }
}

function normalizeSite(url: string): string {
  try {
    const u = new URL(url);
    u.hash = "";
    if (u.pathname === "/") return `${u.protocol}//${u.host}/`;
    return u.toString();
  } catch {
    return url;
  }
}
