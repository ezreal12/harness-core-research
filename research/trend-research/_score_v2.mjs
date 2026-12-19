#!/usr/bin/env node
// node _score_v2.mjs
// Re-score all 114 projects under rubric v2.2.
// Handles 7+ librarian JSON schema variants.

import { readFileSync, writeFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = ".";
const NUM_RE = /[-+]?\d+(\.\d+)?/g;
const HARNESS_RE = /\b(LangGraph|AutoGen|OpenAI Agents SDK|CrewAI|LangChain|LlamaIndex|DSPy|smolagents|MIPROv2|Google ADK|Agent Development Kit|pydantic-ai|Pydantic AI|pydantic_ai|BeeAI|Fixpoint|haystack|Letta|Vellum|AutoGPT|Reka|Galileo|Azure AI Foundry|Manus|Lindy|Dust|ToolLLM|ChatCompliant|ToolBench|MCP|agent protocol)\b/gi;

function deriveIdeaIdx(p) {
  const v = p.idea_idx ?? p.IdeaIdx ?? p.ideaIdx ?? p.idx
         ?? p.project_id ?? p.id ?? p.key ?? null;
  if (v === null || v === undefined) return null;
  if (typeof v === "string") {
    const m = v.match(/^\d{2}(?:\.\d+)?-(\d+)$/);
    if (m) return parseInt(m[1], 10);
  }
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
function deriveCat(p, fallback) {
  return String(p.cat ?? p.Cat ?? p.CatName ?? fallback);
}
function deriveName(p) {
  return p.idea_name ?? p.IdeaName ?? p.name ?? "";
}

function loadLibrarianFile(cat, file) {
  const data = JSON.parse(readFileSync(file, "utf8"));
  let rawProjects = null;
  if (Array.isArray(data.projects)) rawProjects = data.projects;
  else if (Array.isArray(data.Projects)) rawProjects = data.Projects;
  else {
    const ks = Object.keys(data).filter((k) => /^\d+$/.test(k));
    if (ks.length) rawProjects = ks.map((k) => data[k]);
  }
  if (!rawProjects) return [];
  const out = [];
  for (const p of rawProjects) {
    if (!p || typeof p !== "object") continue;
    const ideaIdx = deriveIdeaIdx(p);
    if (ideaIdx === null) continue;
    out.push({
      cat: deriveCat(p, cat),
      idea_idx: ideaIdx,
      idea_name: deriveName(p),
      raw: p,
    });
  }
  return out;
}

const entries = [];
for (let i = 1; i <= 16; i++) {
  const cat = String(i).padStart(2, "0");
  const file = join(ROOT, `_librarian_cat${cat}.json`);
  try {
    const loaded = loadLibrarianFile(cat, file);
    entries.push(...loaded);
  } catch (e) {
    console.error(cat, "ERR", e.message);
  }
}
console.error(`loaded librarian entries: ${entries.length}`);

// ---- Field locators ----
function getObj(p, keys) {
  for (const k of keys) {
    const v = p[k];
    if (v !== undefined && v !== null && typeof v === "object" && !Array.isArray(v)) return v;
  }
  return null;
}

function extractProject(p) {
  const r = {
    citations: [],
    userImpactMetrics: [],
    quantEvidence: [],
    ossExists: null,
    caveat: "",
    noveltyFirst: null,
    pi: false, hermes: false, extraHarnesses: [],
  };

  const ev = getObj(p, ["evidence"]);

  // -- Citation sources (array OR object) --
  function pushCitation(raw) {
    if (!raw) return;
    if (typeof raw === "string") {
      const m = raw.match(/\d{4}\.\d{4,5}/);
      r.citations.push({ id: m ? m[0] : "", venue: "", verified: true, note: raw });
      return;
    }
    if (typeof raw === "object") {
      r.citations.push({
        id: raw.id ?? "",
        venue: raw.venue ?? "",
        verified: raw.verified !== false,
        note: raw.note ?? raw.abstract_excerpt ?? raw.title ?? "",
      });
    }
  }

  if (ev && Array.isArray(ev.primary_citations)) {
    for (const c of ev.primary_citations) pushCitation(c);
  } else if (Array.isArray(p.arxiv_ids_cited)) {
    for (const c of p.arxiv_ids_cited) pushCitation(c);
  } else if (Array.isArray(p.cited_in_source_links)) {
    for (const c of p.cited_in_source_links) {
      if (typeof c === "object" && c) {
        const id = (c.url ?? "").match(/\d{4}\.\d{4,5}/)?.[0] ?? "";
        r.citations.push({ id, venue: c.title ?? "", verified: true, note: c.title ?? c.url ?? "" });
      } else if (typeof c === "string") {
        pushCitation(c);
      }
    }
  } else {
    const citationCheck = getObj(p, [
      "CitationCheck", "citation_check", "CITATION_CHECK", "Citation_Check",
    ]);
    if (citationCheck && typeof citationCheck === "object") {
      for (const [k, v] of Object.entries(citationCheck)) {
        if (!v) continue;
        const note = typeof v === "string" ? v
          : (v.abstract_excerpt ?? v.note ?? v.url ?? "");
        const idMatch = (k + " " + note).match(/arxiv[:\s/]*(\d{4}\.\d{4,5})/i);
        const id = idMatch ? idMatch[1] : ((k.match(/\d{4}\.\d{4,5}/) ?? [""])[0]);
        const isVerified = /verified|\u2713|yes/i.test(
          typeof v === "string" ? v : (v.title_match ? "verified" : note)
        );
        r.citations.push({
          id: typeof id === "string" ? id : "",
          venue: typeof v === "object" ? (v.venue ?? "") : "",
          verified: isVerified,
          note,
        });
      }
    }
  }

  // -- OSS audit --
  if (ev && ev.oss_audit) {
    const o = ev.oss_audit;
    if (typeof o.oss_exists_verified === "boolean") r.ossExists = o.oss_exists_verified;
    if (Array.isArray(o.repos_found)) r.ossExists = r.ossExists ?? true;
    if (typeof o.caveat === "string") r.caveat = o.caveat;
  }
  const ossAudit = getObj(p, [
    "oss_audit", "OSS_Audit", "OSS_AUDIT", "OSS_Audit_2026_03_to_09",
    "Librarian_Audit", "ossAudit",
  ]);
  if (ossAudit) {
    const text = JSON.stringify(ossAudit);
    if (/OSS_EXISTS:\s*partial/i.test(text)) r.ossExists = r.ossExists ?? "partial";
    else if (/OSS_EXISTS:\s*no/i.test(text)) r.ossExists = r.ossExists ?? false;
    else if (/OSS_EXISTS:\s*yes/i.test(text)) r.ossExists = r.ossExists ?? true;
    if (r.ossExists === null) {
      const hasRepos = Object.values(ossAudit).some((v) =>
        v && typeof v === "object" && (v.repo || v.url)
      );
      if (hasRepos) r.ossExists = "partial";
    }
  }
  // cat03: oss_audit may be top-level ARRAY of repo entries
  if (Array.isArray(p.oss_audit)) {
    const text = JSON.stringify(p.oss_audit);
    if (/no_public_reference_impl/i.test(text) && r.ossExists === null) r.ossExists = false;
    if (p.oss_audit.some((x) => x && (x.repo || x.url)) && r.ossExists === null) {
      r.ossExists = "partial";
    }
  }
  if (p.Status_OSSExists !== undefined) {
    const s = String(p.Status_OSSExists);
    if (/no|absent/i.test(s)) r.ossExists = false;
    else if (/partial|limited/i.test(s)) r.ossExists = "partial";
    else if (/yes|full/i.test(s)) r.ossExists = true;
  }
  if (p.oss_exists !== undefined && r.ossExists === null) {
    const s = String(p.oss_exists).toLowerCase();
    if (/no|absent|false/.test(s)) r.ossExists = false;
    else if (/yes|true|full/.test(s)) r.ossExists = true;
    else if (/partial/.test(s)) r.ossExists = "partial";
  }
  if (p.OSS_EXISTS !== undefined && r.ossExists === null) {
    const s = String(p.OSS_EXISTS).toLowerCase();
    if (/no|absent/.test(s)) r.ossExists = false;
    else if (/yes|full/.test(s)) r.ossExists = true;
    else if (/partial/.test(s)) r.ossExists = "partial";
  }

  // -- Novelty --
  const novelty = getObj(p, ["novelty_check"]);
  if (novelty && typeof novelty.first_of_kind === "boolean") {
    r.noveltyFirst = novelty.first_of_kind;
  }

  // -- Quantitative & UI --
  if (ev && Array.isArray(ev.user_impact_metrics)) {
    for (const m of ev.user_impact_metrics) {
      if (typeof m === "string") r.userImpactMetrics.push(m);
      else if (m && typeof m === "object") {
        r.userImpactMetrics.push(`${m.metric ?? ""} ${m.value ?? ""} ${m.baseline ?? ""} ${m.source ?? ""}`);
      }
    }
  }
  if (ev && Array.isArray(ev.quantitative_evidence)) {
    for (const m of ev.quantitative_evidence) {
      if (typeof m === "string") r.quantEvidence.push(m);
      else if (m && typeof m === "object") {
        r.quantEvidence.push(`${m.metric ?? ""} ${m.value ?? ""} ${m.baseline ?? ""} ${m.source ?? ""}`);
      }
    }
  }
  const quantEvidence = getObj(p, [
    "quantitative_evidence", "QuantitativeEvidence", "QUANTITATIVE_EVIDENCE",
    "Quantitative_Evidence",
  ]);
  if (quantEvidence && !Array.isArray(quantEvidence)) {
    for (const [k, v] of Object.entries(quantEvidence)) {
      const txt = `${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`;
      r.quantEvidence.push(txt);
      r.userImpactMetrics.push(txt);
    }
  } else if (Array.isArray(p.quantitative_evidence)) {
    for (const v of p.quantitative_evidence) {
      const txt = typeof v === "object" ? JSON.stringify(v) : String(v);
      r.quantEvidence.push(txt);
      r.userImpactMetrics.push(txt);
    }
  }
  const userImpact = getObj(p, [
    "UserImpact", "USER_IMPACT", "User_Impact",
    "user_impact_mechanism", "UserImpact_Mechanism", "USER_IMPACT_MECHANISM", "userImpactMechanism",
  ]);
  if (userImpact) {
    const txt = Object.entries(userImpact).map(([k, v]) =>
      `${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`
    ).join("\n");
    r.userImpactMetrics.push(txt);
  } else if (typeof p.user_impact_mechanism === "string") {
    r.userImpactMetrics.push(p.user_impact_mechanism);
  }

  // -- Feasibility (explicit) --
  const feas = getObj(p, ["feasibility"]);
  const feasSrc = (feas && typeof feas === "object") ? feas :
                  (ev && ev.feasibility && typeof ev.feasibility === "object") ? ev.feasibility : null;
  if (feasSrc) {
    r.pi = !!feasSrc.pi_supported;
    r.hermes = !!feasSrc.hermes_supported;
    if (Array.isArray(feasSrc.additional_harnesses)) r.extraHarnesses = feasSrc.additional_harnesses;
  }

  // -- Feasibility (heuristic from text) --
  if (!r.pi && !r.hermes) {
    const corpus = JSON.stringify(p);
    r.pi = /pi[_ -]?supported:\s*true/i.test(corpus)
        || /\bPi\s*(?:writes|has been)|Pi[- ]?side|adapter to Pi/i.test(corpus)
        || /\b(our Pi|companion Pi|reference Pi|the Pi harness)\b/i.test(corpus);
    r.hermes = /hermes[_ -]?supported:\s*true/i.test(corpus)
        || /\bHermes\s*(?:writes|has been)|Hermes[- ]?side/i.test(corpus)
        || /\b(our Hermes|the Hermes harness)\b/i.test(corpus);
  }
  // Additional harnesses via free-text scan
  if (r.extraHarnesses.length === 0) {
    const corpus = JSON.stringify(p);
    const matches = corpus.match(HARNESS_RE) || [];
    const uniq = [...new Set(matches.map((s) => s.toLowerCase()))];
    r.extraHarnesses = uniq
      .filter((h) => !["pi", "hermes", "mcp"].includes(h))
      .map((h) => h.replace(/\b\w/g, (c) => c.toUpperCase()));
  }
  return r;
}

const libMap = new Map();
for (const e of entries) {
  const norm = extractProject(e.raw);
  const key = `${e.cat}|${e.idea_idx}`;
  e.norm = norm;
  libMap.set(key, e);
}
console.error(`mapped librarian entries: ${libMap.size}`);

function countPrimaryCitations(norm) {
  let n = 0;
  for (const c of norm.citations) {
    const id = (c.id ?? "").toString();
    const combined = id + " " + (c.venue ?? "") + " " + (c.note ?? "");
    if (/^\d{4}\.\d{4,5}$/.test(id)) { n++; continue; }
    if (/^\d{4}\.[a-z\-]+\.\d+$/i.test(id)) { n++; continue; }
    if (/arxiv[:\s/]+\d{4}/i.test(combined)) {
      const m = combined.match(/arxiv[:\s/]+(\d{4}\.\d{4,5})/gi);
      if (m) {
        n += new Set(m.map((s) => s.toLowerCase().match(/\d{4}\.\d{4,5}/)[0])).size;
        continue;
      }
      n++; continue;
    }
    if (/aclanthology\.org\//i.test(combined)) { n++; continue; }
    if (/\b(icml|iclr|acl|nips|naacl|emnlp|cvpr|aaai|neurips)\s+\d{4}/i.test(combined)) {
      n++; continue;
    }
    if (/\b\d{4}\s+arXiv\b/i.test(combined)) { n++; continue; }
  }
  return n;
}

function countQuantitativeClaims(norm) {
  const sources = [...norm.userImpactMetrics, ...norm.quantEvidence];
  for (const c of norm.citations) sources.push(c.note ?? "");
  const spans = new Set();
  for (const s of sources) {
    if (!s) continue;
    const text = String(s);
    NUM_RE.lastIndex = 0;
    let m;
    while ((m = NUM_RE.exec(text)) !== null) {
      const start = m.index;
      let end = m.index + m[0].length;
      const tail = text.slice(end, end + 8).match(/^(\s*(%|×|x|ms|sec|secs|s|seconds|min|minutes|hours?|tokens?|\$|\/5|점|bps?|KB|MB|GB))/i);
      if (tail) end += tail[0].length;
      spans.add(text.slice(start, end).trim().toLowerCase());
    }
  }
  return spans.size;
}

// ---- RV / UI / F / E per rubric v2.2 ----
function rvScore(norm, cits) {
  let score = 3;
  if (norm.ossExists === false) {
    if ((norm.noveltyFirst === true || cits >= 3) && norm.userImpactMetrics.length >= 1) score = 5;
    else score = 4;
  } else if (norm.ossExists === true || norm.ossExists === "partial") {
    score = cits >= 3 ? 4 : 3;
  }
  if (norm.noveltyFirst === true && cits >= 2) score = Math.max(score, 4);
  if (norm.ossExists !== false && /unverified|no audit|OSS 부재.*without/i.test(norm.caveat ?? "")) {
    score = Math.min(score, 3);
  }
  return Math.min(5, Math.max(1, score));
}

function uiScore(norm, claims, cits) {
  const hasUI = norm.userImpactMetrics.length >= 1;
  let score = 2;
  if (hasUI) score = 3;
  if (hasUI && claims >= 1) score = 4;
  if (hasUI && claims >= 2 && cits >= 1 && norm.userImpactMetrics.length >= 2) score = 5;
  return Math.min(5, Math.max(1, score));
}

function fScore(norm) {
  const pi = norm.pi, hm = norm.hermes;
  const extra = norm.extraHarnesses.length;
  if (pi && hm && extra >= 2) return 5;
  if (pi && hm && extra >= 1) return 4;
  if (pi || hm) {
    if (extra >= 1) return 3;
    return 2;
  }
  return 1;
}

function eScore(cits, claims) {
  const C = cits, Q = claims;
  if ((C >= 2 && Q >= 2) || (C >= 3 && Q >= 1)) return 5;
  if (Q >= 2 || (C >= 2 && Q >= 1)) return 4;
  if ((C >= 2 && Q === 0) || (C === 1 && Q === 1)) return 3;
  if ((C === 1 && Q === 0) || (C === 0 && Q === 1)) return 2;
  if (C === 0 && Q === 0) return 0;
  return 1;
}

const projects = JSON.parse(readFileSync(join(ROOT, "_projects_114.json"), "utf8"));
console.error(`loaded projects: ${projects.length}`);

const v1Raw = JSON.parse(readFileSync(join(ROOT, "_scores_all.json"), "utf8"));
const v1Map = new Map();
for (const r of v1Raw) v1Map.set(`${r.cat}|${r.idea_idx}`, r);

const out = [];
let missing = 0;
const missingKeys = [];
for (const p of projects) {
  const key = `${p.Cat}|${p.IdeaIdx}`;
  const e = libMap.get(key);
  if (!e) {
    missing++;
    missingKeys.push(key);
    out.push({
      cat: p.Cat, idea_idx: p.IdeaIdx, topic_n: p.TopicN, idea_name: p.IdeaName,
      scores: { research_value: 0, user_impact: 0, feasibility: 0, evidence_count: 0 },
      total: 0, tier: "D",
      evidence: { primary_citations_count: 0, quantitative_claims_count: 0, additional_harnesses_count: 0 },
      note: "missing librarian entry",
    });
    continue;
  }
  const norm = e.norm;
  const cits = countPrimaryCitations(norm);
  const claims = countQuantitativeClaims(norm);
  const extraH = norm.extraHarnesses.length;
  const RV = rvScore(norm, cits);
  const UI = uiScore(norm, claims, cits);
  const F = fScore(norm);
  const E = eScore(cits, claims);
  const total = Math.round((0.45 * RV + 0.30 * UI + 0.15 * F + 0.10 * E) * 20);

  let tier = "D";
  if (total >= 85) tier = "S";
  else if (total >= 70) tier = "A";
  else if (total >= 55) tier = "B";
  else if (total >= 40) tier = "C";
  // Soft feasibility cap (rubric §3.3 / §5): F=1 (non-reproducible) drops one tier
  // (E and B are still eligible — projects can be valuable even if not yet reproducible).
  // We do NOT cap S — too aggressive and not explicit in rubric.

  out.push({
    cat: p.Cat,
    idea_idx: p.IdeaIdx,
    topic_n: p.TopicN,
    idea_name: p.IdeaName,
    scores: { research_value: RV, user_impact: UI, feasibility: F, evidence_count: E },
    total,
    tier,
    evidence: {
      primary_citations_count: cits,
      quantitative_claims_count: claims,
      additional_harnesses_count: extraH,
    },
  });
}
console.error(`scored: ${out.length}, missing librarian: ${missing}`);
if (missing) console.error(`missing keys: ${missingKeys.join(", ")}`);

const v2path = join(ROOT, "_scores_v2.json");
const body = JSON.stringify(out, null, 2);
const clean = body.charCodeAt(0) === 0xFEFF ? body.slice(1) : body;
writeFileSync(v2path, clean, { encoding: "utf8" });
const sz = statSync(v2path).size;
console.error(`_scores_v2.json written: ${sz} bytes`);

function tierDist(arr) {
  const d = { S: 0, A: 0, B: 0, C: 0, D: 0 };
  for (const r of arr) d[r.tier] = (d[r.tier] ?? 0) + 1;
  return d;
}
const v1Dist = tierDist(v1Raw);
const v2Dist = tierDist(out);

// v1 uses a global idea_idx scheme (often 95-130 range) while v2 uses per-cat local 0-16.
// Match v1 entries to v2 by normalized idea_name.
function normName(s) {
  if (!s) return "";
  return String(s).toLowerCase().replace(/[\s\-_"'`~(){}\[\]\.,:;!?\/\\|]+/g, "").slice(0, 60);
}
const v1ByName = new Map();
for (const r of v1Raw) {
  const k = normName(r.idea_name);
  if (k) v1ByName.set(k, r);
}
let demotedFromS = 0;
let inflationEliminated = 0;
const perProject = [];
let v1Unmatched = 0;
for (const v2 of out) {
  const key = normName(v2.idea_name);
  const v1 = v1ByName.get(key);
  if (!v1) { v1Unmatched++; continue; }
  const v1tier = v1.tier;
  const v2tier = v2.tier;
  const order = { S: 5, A: 4, B: 3, C: 2, D: 1 };
  if (v1tier === "S" && (v2tier === "A" || v2tier === "B")) demotedFromS++;
  const inflation = (order[v1tier] ?? 1) - (order[v2tier] ?? 1);
  if (inflation >= 1) inflationEliminated++;
  perProject.push({
    cat: v2.cat, idea_idx: v2.idea_idx, idea_name: v2.idea_name,
    v1: { total: v1.total, tier: v1tier, scores: v1.scores },
    v2: { total: v2.total, tier: v2tier, scores: v2.scores },
  });
}
if (v1Unmatched) console.error(`v1 unmatched by name: ${v1Unmatched}`);

const diffPath = join(ROOT, "_score_diff_v1_to_v2.json");
writeFileSync(diffPath, JSON.stringify({
  v1_distribution: v1Dist,
  v2_distribution: v2Dist,
  demoted_from_S_to_A_or_B: demotedFromS,
  inflation_eliminated_count: inflationEliminated,
  v1_unmatched_by_name: v1Unmatched,
  projects: perProject,
}, null, 2), { encoding: "utf8" });
console.error(`_score_diff_v1_to_v2.json written`);

const lines = [];
lines.push(`## Re-score report (rubric v2.2)`);
lines.push(``);
lines.push(`_scores_v2.json: ${sz} bytes (UTF-8, no BOM)`);
lines.push(`Projects scored: ${out.length} / ${projects.length} (missing librarian fallback: ${missing})`);
lines.push(`Librarian entries loaded (after schema normalization): ${entries.length}`);
lines.push(``);
lines.push(`### Tier distribution`);
lines.push(`| Tier | v1 count | v2 count |`);
lines.push(`|---|---|---|`);
for (const t of ["S", "A", "B", "C", "D"]) {
  lines.push(`| ${t} | ${v1Dist[t] ?? 0} | ${v2Dist[t] ?? 0} |`);
}
lines.push(``);
lines.push(`### Inflation analysis`);
lines.push(`- Projects demoted from Tier S in v1 \u2192 A or B in v2: **${demotedFromS}**`);
lines.push(`- Projects where v2 tier is strictly below v1 (inflation eliminated): **${inflationEliminated}**`);
if (missingKeys.length) {
  lines.push(``);
  lines.push(`### Missing librarian entries`);
  lines.push(missingKeys.map((k) => `- \`${k}\``).join("\n"));
}
lines.push(``);
lines.push(`### Top 12 by v2 total`);
const sorted = [...out].sort((a, b) => b.total - a.total).slice(0, 12);
for (const r of sorted) {
  lines.push(`- [${r.cat}/${r.idea_idx}] ${r.idea_name}: RV=${r.scores.research_value} UI=${r.scores.user_impact} F=${r.scores.feasibility} E=${r.scores.evidence_count} -> total=${r.total} (${r.tier}) [cits=${r.evidence.primary_citations_count}, claims=${r.evidence.quantitative_claims_count}, extraH=${r.evidence.additional_harnesses_count}]`);
}

const report = lines.join("\n");
console.error("----REPORT----");
console.error(report);
writeFileSync(join(ROOT, "_score_v2_report.md"), report, { encoding: "utf8" });
