export interface ParsedQuery {
  nameTerms: string[];
  effectTerms: string[];
  cardNumberTerms: string[];
  subtypeTerms: string[];
  type: string | null;
  costOp: string | null;
  costVal: number | null;
  attribute: string | null;
  rank: string | null;
}

export function parseQuery(raw: string): ParsedQuery {
  const result: ParsedQuery = {
    nameTerms: [],
    effectTerms: [],
    cardNumberTerms: [],
    subtypeTerms: [],
    type: null,
    costOp: null,
    costVal: null,
    attribute: null,
    rank: null,
  };
  const tokens = raw.match(/(?:s|n|t|c|a|r):(?:"[^"]*"|\S+)|"[^"]*"|\S+/g) || [];
  for (const tok of tokens) {
    const colonIdx = tok.indexOf(":");
    if (colonIdx > 0 && colonIdx < 3) {
      const key = tok.slice(0, colonIdx).toLowerCase();
      const val = tok.slice(colonIdx + 1).replace(/^"|"$/g, "").trim();
      if (key === "s") result.subtypeTerms.push(val.toLowerCase());
      else if (key === "#") result.cardNumberTerms.push(val.toLowerCase());
      else if (key === "n") result.nameTerms.push(val.toLowerCase());
      else if (key === "t") result.type = val.toLowerCase().replace(/ /g, "_");
      else if (key === "a") result.attribute = val;
      else if (key === "r") result.rank = val;
      else if (key === "c") {
        const m = val.match(/^(>=|<=|>|<|=)?(\d+)$/);
        if (m) {
          result.costOp = m[1] || "=";
          result.costVal = parseInt(m[2]);
        }
      }
    } else if (tok.startsWith("#") && tok.length > 1) {
      result.cardNumberTerms.push(tok.slice(1).toLowerCase());
    } else {
      result.effectTerms.push(tok.replace(/^"|"$/g, "").toLowerCase());
    }
  }
  return result;
}

export function matchesQuery(cardWithType: any, q: ParsedQuery): boolean {
  const card = cardWithType.card;
  const cardType = cardWithType.cardType;

  for (const term of q.cardNumberTerms) {
    if (!(card.cardNumber || "").toLowerCase().includes(term)) return false;
  }

  for (const term of q.subtypeTerms) {
    const subtypeFields = [
      card.class1, card.class2, card.class3,
      card.additionalType,
      card.type,
      card.attackType,
      card.type1, card.type2,
    ].filter(Boolean).join(" ").toLowerCase();
    if (!subtypeFields.includes(term)) return false;
  }

  for (const term of q.nameTerms) {
    if (
      !(card.cardName || "").toLowerCase().includes(term) &&
      !(card.cardNumber || "").toLowerCase().includes(term)
    )
      return false;
  }

  for (const term of q.effectTerms) {
    const eff = (
      (card.effect || "") +
      " " +
      (card.effectKeyword || "")
    ).toLowerCase();
    if (!eff.includes(term)) return false;
  }

  if (
    q.type &&
    cardType !== q.type &&
    cardType.replace("_", "") !== q.type.replace("_", "")
  )
    return false;

  if (q.costVal !== null) {
    const cost =
      cardType === "weapon" ? card.buildPoint ?? 0 : card.cost ?? 0;
    const op = q.costOp || "=";
    if (op === "=" && cost !== q.costVal) return false;
    if (op === ">" && !(cost > q.costVal)) return false;
    if (op === "<" && !(cost < q.costVal)) return false;
    if (op === ">=" && !(cost >= q.costVal)) return false;
    if (op === "<=" && !(cost <= q.costVal)) return false;
  }

  if (
    q.attribute &&
    (card.attribute || "").toLowerCase() !== q.attribute.toLowerCase()
  )
    return false;

  if (q.rank && (card.rank || "").toLowerCase() !== q.rank.toLowerCase())
    return false;

  return true;
}

export const SEARCH_HELP_ROWS = [
  { syntax: "s:subtype", meaning: "Sub-type (class, mode, attack type…)", example: "s:energy" },
  { syntax: "t:type", meaning: "Card type", example: "t:weapon" },
  { syntax: "c:N", meaning: "Exact cost/BP", example: "c:100" },
  { syntax: "c:>=N", meaning: "Cost comparison", example: "c:>=50" },
  { syntax: "a:attr", meaning: "Weapon attribute", example: "a:Beam" },
  { syntax: "r:rank", meaning: "Skill/attack rank", example: "r:S Rank" },
  { syntax: "n:text", meaning: "Name contains", example: "n:beam rifle" },
  { syntax: "#:NUM", meaning: "Card number contains", example: "#:A001" },
  { syntax: "word", meaning: "Effect text contains", example: "reload" },
  { syntax: '"phrase"', meaning: "Exact phrase in effect", example: '"speed arms"' },
] as const;
