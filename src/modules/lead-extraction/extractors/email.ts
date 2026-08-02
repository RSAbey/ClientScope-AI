import type { ExtractedEmail } from "@/types/lead-extraction";
import {
  flattenJsonLd,
  getJsonLdBlocks,
  matchAll,
  stripTags,
  uniq,
} from "@/modules/lead-extraction/utils/dom";

const EMAIL_RE = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g;

const BLOCKED = new Set([
  "example.com",
  "email.com",
  "domain.com",
  "sentry.io",
  "wixpress.com",
  "schema.org",
]);

/** Email Extractor — mailto:, JSON-LD email, visible text. */
export class EmailExtractor {
  static extract(html: string): ExtractedEmail {
    const emails: string[] = [];

    const mailto = html.matchAll(/href\s*=\s*["']mailto:([^"'?]+)(?:\?[^"']*)?["']/gi);
    for (const m of mailto) {
      emails.push(m[1].trim().toLowerCase());
    }

    const nodes = flattenJsonLd(getJsonLdBlocks(html));
    for (const node of nodes) {
      const email = node.email;
      if (typeof email === "string") emails.push(email.trim().toLowerCase());
      if (Array.isArray(email)) {
        for (const e of email) if (typeof e === "string") emails.push(e.trim().toLowerCase());
      }
    }

    const text = stripTags(html);
    for (const e of matchAll(text, EMAIL_RE)) {
      emails.push(e.toLowerCase());
    }

    const unique = uniq(emails).filter(isPlausibleEmail).slice(0, 15);
    const fromMailto = (html.match(/mailto:/gi) || []).length > 0;
    return {
      emails: unique,
      primary: pickPrimary(unique),
      confidence: unique.length ? (fromMailto ? 0.92 : 0.6) : 0,
      source: unique.length ? (fromMailto ? "mailto" : "text/json-ld") : "none",
    };
  }
}

function isPlausibleEmail(email: string): boolean {
  if (!/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(email)) return false;
  const domain = email.split("@")[1]?.toLowerCase() || "";
  if (BLOCKED.has(domain)) return false;
  if (/\.(png|jpg|jpeg|gif|svg|webp|css|js)$/i.test(domain)) return false;
  return true;
}

function pickPrimary(emails: string[]): string | null {
  if (!emails.length) return null;
  const preferred = emails.find((e) =>
    /^(info|contact|sales|hello|support|admin|office)@/i.test(e)
  );
  return preferred || emails[0];
}
