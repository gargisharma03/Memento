import {
  APPLIANCES,
  type ApplianceGuideData,
  type ControlInfo,
} from "./instructions";

export interface DetectionResult {
  appliance: ApplianceGuideData;
  matchedKeywords: string[];
  matchedControls: ControlInfo[];
}

function tokenize(rawText: string): string[] {
  return rawText
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length >= 2);
}

function editDistanceAtMostOne(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;

  let i = 0;
  let j = 0;
  let edits = 0;

  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
    } else {
      edits++;
      if (edits > 1) return false;
      if (a.length > b.length) i++;
      else if (b.length > a.length) j++;
      else {
        i++;
        j++;
      }
    }
  }

  return edits + (a.length - i) + (b.length - j) <= 1;
}

function keywordFound(
  keyword: string,
  tokens: string[],
  normalized: string
): boolean {
  if (normalized.includes(keyword)) return true;
  if (keyword.length < 4) return false;
  return tokens.some((token) => editDistanceAtMostOne(token, keyword));
}

export function detectAppliance(
  rawText: string,
  minMatches = 2
): DetectionResult | null {
  const tokens = tokenize(rawText);
  if (tokens.length === 0) return null;

  const normalized = tokens.join(" ");
  let best: DetectionResult | null = null;

  for (const appliance of APPLIANCES) {
    const matchedKeywords = appliance.keywords.filter((kw) =>
      keywordFound(kw.toLowerCase(), tokens, normalized)
    );

    if (
      matchedKeywords.length >= minMatches &&
      (!best || matchedKeywords.length > best.matchedKeywords.length)
    ) {
      const matchedControls = matchedKeywords
        .map((kw) => appliance.controls[kw.toLowerCase()])
        .filter((ctrl): ctrl is ControlInfo => Boolean(ctrl));

      best = {
        appliance,
        matchedKeywords,
        matchedControls,
      };
    }
  }

  return best;
}