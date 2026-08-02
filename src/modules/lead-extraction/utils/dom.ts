/** Reusable HTML / DOM-text helpers for lead extraction (no AI). */

export function decodeEntities(text: string): string {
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

export function stripTags(html: string): string {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  );
}

export function getTitle(html: string): string {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? stripTags(m[1]) : "";
}

export function getMeta(html: string, name: string): string | null {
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

export function getJsonLdBlocks(html: string): Record<string, unknown>[] {
  const blocks: Record<string, unknown>[] = [];
  const regex =
    /<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(match[1].trim()) as unknown;
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (item && typeof item === "object") blocks.push(item as Record<string, unknown>);
        }
      } else if (parsed && typeof parsed === "object") {
        blocks.push(parsed as Record<string, unknown>);
      }
    } catch {
      /* ignore invalid JSON-LD */
    }
  }
  return blocks;
}

export function flattenJsonLd(blocks: Record<string, unknown>[]): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  for (const block of blocks) {
    out.push(block);
    const graph = block["@graph"];
    if (Array.isArray(graph)) {
      for (const node of graph) {
        if (node && typeof node === "object") out.push(node as Record<string, unknown>);
      }
    }
  }
  return out;
}

export function jsonLdTypes(node: Record<string, unknown>): string[] {
  const t = node["@type"];
  if (typeof t === "string") return [t.toLowerCase()];
  if (Array.isArray(t)) return t.map((x) => String(x).toLowerCase());
  return [];
}

export function absoluteUrl(base: string, href: string): string {
  try {
    return new URL(href, base || undefined).toString();
  } catch {
    return href;
  }
}

export function extractHrefs(html: string, pageUrl = ""): { href: string; text: string }[] {
  const links: { href: string; text: string }[] = [];
  const regex = /<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const href = absoluteUrl(pageUrl, match[1].trim());
    const text = stripTags(match[2]).slice(0, 200);
    if (href && !href.toLowerCase().startsWith("javascript:")) {
      links.push({ href, text });
    }
    if (links.length >= 200) break;
  }
  return links;
}

export function extractVisibleText(html: string, max = 20000): string {
  return stripTags(html).slice(0, max);
}

export function matchAll(text: string, pattern: RegExp): string[] {
  const flags = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`;
  const re = new RegExp(pattern.source, flags);
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    out.push(m[0]);
    if (out.length >= 50) break;
  }
  return out;
}

export function uniq(values: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of values) {
    const key = v.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(v.trim());
  }
  return out;
}

export function firstNonEmpty(...values: Array<string | null | undefined>): string | null {
  for (const v of values) {
    if (v && v.trim()) return v.trim();
  }
  return null;
}

export function attributeValue(tagHtml: string, attr: string): string | null {
  const m = tagHtml.match(new RegExp(`${attr}\\s*=\\s*["']([^"']*)["']`, "i"));
  return m ? decodeEntities(m[1]) : null;
}

export function findByItemprop(html: string, prop: string): string[] {
  const values: string[] = [];
  const tagRegex = new RegExp(
    `<[^>]+itemprop\\s*=\\s*["']${prop}["'][^>]*>([\\s\\S]*?)<\\/[^>]+>`,
    "gi"
  );
  let m: RegExpExecArray | null;
  while ((m = tagRegex.exec(html)) !== null) {
    const text = stripTags(m[1]);
    if (text) values.push(text);
    if (values.length >= 20) break;
  }
  const contentRegex = new RegExp(
    `<[^>]+itemprop\\s*=\\s*["']${prop}["'][^>]+content\\s*=\\s*["']([^"']+)["'][^>]*>`,
    "gi"
  );
  while ((m = contentRegex.exec(html)) !== null) {
    values.push(decodeEntities(m[1]));
    if (values.length >= 20) break;
  }
  return uniq(values);
}
