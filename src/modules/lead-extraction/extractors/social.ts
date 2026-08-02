import type { ExtractedSocial } from "@/types/lead-extraction";
import { absoluteUrl, extractHrefs, uniq } from "@/modules/lead-extraction/utils/dom";

const NETWORKS: { network: string; pattern: RegExp }[] = [
  { network: "facebook", pattern: /(?:facebook\.com|fb\.com)\//i },
  { network: "linkedin", pattern: /linkedin\.com\//i },
  { network: "instagram", pattern: /instagram\.com\//i },
  { network: "twitter", pattern: /(?:twitter\.com|x\.com)\//i },
  { network: "youtube", pattern: /(?:youtube\.com|youtu\.be)\//i },
  { network: "tiktok", pattern: /tiktok\.com\//i },
  { network: "pinterest", pattern: /pinterest\.com\//i },
  { network: "github", pattern: /github\.com\//i },
];

/** Social Profile Extractor — detect known social networks from hrefs. */
export class SocialProfileExtractor {
  static extract(html: string, pageUrl = ""): ExtractedSocial {
    const links = extractHrefs(html, pageUrl);
    const profiles: { network: string; url: string }[] = [];
    const seen = new Set<string>();

    for (const link of links) {
      const href = absoluteUrl(pageUrl, link.href);
      for (const { network, pattern } of NETWORKS) {
        if (!pattern.test(href)) continue;
        if (/\/sharer|\/share|\/intent\//i.test(href)) continue;
        const key = `${network}:${href.toLowerCase()}`;
        if (seen.has(key)) continue;
        seen.add(key);
        profiles.push({ network, url: href });
      }
    }

    const rawUrls = uniq(
      (html.match(
        /https?:\/\/(?:www\.)?(?:facebook|linkedin|instagram|twitter|x|youtube|tiktok|pinterest|github)\.com\/[^\s"'<>]+/gi
      ) || []) as string[]
    );
    for (const href of rawUrls) {
      for (const { network, pattern } of NETWORKS) {
        if (!pattern.test(href)) continue;
        const cleaned = href.replace(/[.,);]+$/, "");
        const key = `${network}:${cleaned.toLowerCase()}`;
        if (seen.has(key)) continue;
        seen.add(key);
        profiles.push({ network, url: cleaned });
      }
    }

    return {
      profiles: profiles.slice(0, 20),
      confidence: profiles.length ? 0.85 : 0,
      source: profiles.length ? "href-scan" : "none",
    };
  }
}
