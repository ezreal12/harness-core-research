/*
 * sb3-agents-md.test.ts — guards for the sb-3.jsonl recipe.
 *
 * sb-3 is the AGENTS.md precedence probe. Two scenarios inline:
 *   - Scenario A: cwd=sub/deep with AGENTS.md at root, sub/, sub/deep/
 *   - Scenario B: cwd=sub/deep/inner with AGENTS.md at all 4 levels
 *                  (root, sub/, sub/deep/, sub/deep/inner/)
 *
 * The probe asserts that for a given cwd, the harness picks the
 * AGENTS.md file at the most-specific matching directory (i.e. closest
 * ancestor that contains the file). This file verifies the recipe
 * declarations are consistent and that an in-memory precedence
 * function matches what the recipe expects.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

import {
  collectExpectedSegments,
  loadRecipe,
  splitScenarios,
  type ExpectSegmentStep,
  type SetupDirsStep,
  type RecipeStep,
} from "../../../recipes/src/loader.ts";
import { canonicalize } from "../../../common/src/canonical_json.ts";

const SB3_PATH =
  "<REPO_ROOT>\\projects\\01-flow-optimization\\prototype\\flow-probe\\recipes\\sb-3.jsonl";

/* -------------------------------------------------------------------------- */
/*  Recipe-format static guards                                              */
/* -------------------------------------------------------------------------- */

describe("sb-3: recipe format", () => {
  it("loads + validates + splits into exactly 2 scenarios", () => {
    const result = loadRecipe(SB3_PATH);
    assert.equal(
      result.jsonlErrors.length,
      0,
      `JSONL parse errors: ${JSON.stringify(result.jsonlErrors)}`,
    );
    assert.ok(
      result.validation.valid,
      `validation errors: ${JSON.stringify(result.validation.errors)}`,
    );
    const scenarios = splitScenarios(result.recipe);
    assert.equal(
      scenarios.length,
      2,
      `sb-3 must have 2 scenarios, got ${scenarios.length}`,
    );
  });

  it("scenario 0 uses cwd=sub/deep and declares 3 expect_segment assertions", () => {
    const { recipe } = loadRecipe(SB3_PATH);
    const scenarios = splitScenarios(recipe);
    const scen0 = scenarios[0]!;
    const user = scen0.find(
      (s): s is Extract<RecipeStep, { step: "user" }> => s.step === "user",
    );
    assert.ok(user, "scenario 0 must declare a user step");
    assert.equal(
      user.cwd,
      "sub/deep",
      `scenario 0 user.cwd must be 'sub/deep', got '${user.cwd ?? "(unset)"}'`,
    );
    const segs = collectExpectedSegments({ steps: scen0 });
    assert.equal(
      segs.length,
      3,
      `scenario 0 must declare 3 expect_segment assertions, got ${segs.length}`,
    );
    const seen = new Set(segs.map((s) => s.in_cwd));
    for (const cwd of [".", "sub", "sub/deep"]) {
      assert.ok(
        seen.has(cwd),
        `scenario 0 must include in_cwd='${cwd}'; got ${[...seen].join(",")}`,
      );
    }
  });

  it("scenario 1 uses cwd=sub/deep/inner and declares 2 expect_segment assertions", () => {
    const { recipe } = loadRecipe(SB3_PATH);
    const scenarios = splitScenarios(recipe);
    const scen1 = scenarios[1]!;
    const user = scen1.find(
      (s): s is Extract<RecipeStep, { step: "user" }> => s.step === "user",
    );
    assert.ok(user, "scenario 1 must declare a user step");
    assert.equal(
      user.cwd,
      "sub/deep/inner",
      `scenario 1 user.cwd must be 'sub/deep/inner', got '${user.cwd ?? "(unset)"}'`,
    );
    const segs = collectExpectedSegments({ steps: scen1 });
    assert.equal(
      segs.length,
      2,
      `scenario 1 must declare 2 expect_segment assertions, got ${segs.length}`,
    );
    const seen = new Set(segs.map((s) => s.in_cwd));
    for (const cwd of ["sub/deep", "sub/deep/inner"]) {
      assert.ok(
        seen.has(cwd),
        `scenario 1 must include in_cwd='${cwd}'; got ${[...seen].join(",")}`,
      );
    }
  });

  it("expect_segment.source is 'AGENTS.md' for every assertion (recipe-only enum value)", () => {
    const { recipe } = loadRecipe(SB3_PATH);
    for (let i = 0; i < recipe.steps.length; i++) {
      const s = recipe.steps[i]!;
      if (s.step !== "expect_segment") continue;
      assert.equal(
        s.source,
        "AGENTS.md",
        `step ${i}: expect_segment.source must be 'AGENTS.md', got '${s.source}'`,
      );
    }
  });

  it("each scenario's setup_dirs.tree contains AGENTS.md at all 3 (or 4) nested levels", () => {
    const { recipe } = loadRecipe(SB3_PATH);
    const scenarios = splitScenarios(recipe);
    for (let s = 0; s < scenarios.length; s++) {
      const setup = scenarios[s]!.find(
        (st): st is SetupDirsStep => st.step === "setup_dirs",
      );
      assert.ok(setup, `scenario ${s} must have setup_dirs`);
      const tree = setup.tree;
      assert.ok(
        Object.prototype.hasOwnProperty.call(tree, "AGENTS.md"),
        `scenario ${s} tree must include root 'AGENTS.md'`,
      );
      assert.ok(
        Object.prototype.hasOwnProperty.call(tree, "sub/AGENTS.md"),
        `scenario ${s} tree must include 'sub/AGENTS.md'`,
      );
      assert.ok(
        Object.prototype.hasOwnProperty.call(tree, "sub/deep/AGENTS.md"),
        `scenario ${s} tree must include 'sub/deep/AGENTS.md'`,
      );
      if (s === 1) {
        assert.ok(
          Object.prototype.hasOwnProperty.call(tree, "sub/deep/inner/AGENTS.md"),
          `scenario 1 must additionally include 'sub/deep/inner/AGENTS.md'`,
        );
      }
    }
  });
});

/* -------------------------------------------------------------------------- */
/*  Precedence helper — pure-function mirror of the rule under test          */
/* -------------------------------------------------------------------------- */

/**
 * Pure-function mirror of the AGENTS.md precedence rule: given a
 * directory tree and a cwd, return the workspace-relative path of the
 * AGENTS.md file the harness would pick (closest ancestor that
 * contains an AGENTS.md).
 */
function selectAgentsMd(
  tree: Record<string, string>,
  cwd: string,
): string | null {
  const candidates: string[] = [];
  // Walk from cwd → parent → grandparent → … → root.
  let cur = cwd;
  for (let i = 0; i < 10; i++) {
    candidates.push(cur === "." ? "AGENTS.md" : `${cur}/AGENTS.md`);
    if (cur === ".") break;
    const parent = dirnameOf(cur);
    if (parent === cur) break;
    cur = parent;
  }
  for (const cand of candidates) {
    if (Object.prototype.hasOwnProperty.call(tree, cand)) return cand;
  }
  return null;
}

function dirnameOf(p: string): string {
  if (!p.includes("/")) return ".";
  const idx = p.lastIndexOf("/");
  if (idx === 0) return "/";
  return p.slice(0, idx);
}

/* -------------------------------------------------------------------------- */
/*  Precedence guards                                                         */
/* -------------------------------------------------------------------------- */

describe("sb-3: AGENTS.md precedence invariants", () => {
  const { recipe } = loadRecipe(SB3_PATH);
  const scenarios = splitScenarios(recipe);
  const scen0Setup = scenarios[0]!.find(
    (s): s is SetupDirsStep => s.step === "setup_dirs",
  )!;
  const scen1Setup = scenarios[1]!.find(
    (s): s is SetupDirsStep => s.step === "setup_dirs",
  )!;

  it("cwd=sub/deep picks sub/deep/AGENTS.md (most-specific match)", () => {
    assert.equal(
      selectAgentsMd(scen0Setup.tree, "sub/deep"),
      "sub/deep/AGENTS.md",
    );
  });

  it("cwd=sub/deep/inner picks sub/deep/inner/AGENTS.md (scenario 1 tree)", () => {
    assert.equal(
      selectAgentsMd(scen1Setup.tree, "sub/deep/inner"),
      "sub/deep/inner/AGENTS.md",
    );
  });

  it("cwd=sub picks sub/AGENTS.md", () => {
    assert.equal(selectAgentsMd(scen0Setup.tree, "sub"), "sub/AGENTS.md");
    assert.equal(selectAgentsMd(scen1Setup.tree, "sub"), "sub/AGENTS.md");
  });

  it("cwd=. picks AGENTS.md (root)", () => {
    assert.equal(selectAgentsMd(scen0Setup.tree, "."), "AGENTS.md");
    assert.equal(selectAgentsMd(scen1Setup.tree, "."), "AGENTS.md");
  });

  it("scenario 0 (cwd=sub/deep) → all 3 expected segment assertions match the precedence rule", () => {
    const segs = collectExpectedSegments({ steps: scenarios[0]! });
    const expected: Record<string, string> = {
      "sub/deep": "sub/deep/AGENTS.md",
      sub: "sub/AGENTS.md",
      ".": "AGENTS.md",
    };
    for (const seg of segs) {
      const cwd = seg.in_cwd!;
      const picked = selectAgentsMd(scen0Setup.tree, cwd);
      assert.equal(
        picked,
        expected[cwd],
        `cwd=${cwd}: expected ${expected[cwd]}, got ${picked}`,
      );
    }
  });

  it("scenario 1 (cwd=sub/deep/inner) → 2 expected segment assertions match the precedence rule", () => {
    const segs = collectExpectedSegments({ steps: scenarios[1]! });
    const expected: Record<string, string> = {
      "sub/deep/inner": "sub/deep/inner/AGENTS.md",
      "sub/deep": "sub/deep/AGENTS.md",
    };
    for (const seg of segs) {
      const cwd = seg.in_cwd!;
      const picked = selectAgentsMd(scen1Setup.tree, cwd);
      assert.equal(
        picked,
        expected[cwd],
        `cwd=${cwd}: expected ${expected[cwd]}, got ${picked}`,
      );
    }
  });

  it("precedence is strict: a deeper AGENTS.md ALWAYS wins over a shallower one", () => {
    const tree = {
      "AGENTS.md": "root",
      "a/AGENTS.md": "a",
      "a/b/AGENTS.md": "a/b",
      "a/b/c/AGENTS.md": "a/b/c",
    };
    assert.equal(selectAgentsMd(tree, "a/b/c/d"), "a/b/c/AGENTS.md");
    assert.equal(selectAgentsMd(tree, "a/b/c"), "a/b/c/AGENTS.md");
    assert.equal(selectAgentsMd(tree, "a/b"), "a/b/AGENTS.md");
    assert.equal(selectAgentsMd(tree, "a"), "a/AGENTS.md");
    assert.equal(selectAgentsMd(tree, "."), "AGENTS.md");
  });

  it("cwd with no AGENTS.md ancestors returns null (graceful fallback)", () => {
    const tree: Record<string, string> = { "other/file.txt": "x" };
    assert.equal(selectAgentsMd(tree, "."), null);
    assert.equal(selectAgentsMd(tree, "a"), null);
    assert.equal(selectAgentsMd(tree, "a/b/c"), null);
  });
});

/* -------------------------------------------------------------------------- */
/*  Determinism                                                              */
/* -------------------------------------------------------------------------- */

describe("sb-3: determinism", () => {
  it("selectAgentsMd is pure: same (tree, cwd) → same result across repeated calls", () => {
    const { recipe } = loadRecipe(SB3_PATH);
    const scenarios = splitScenarios(recipe);
    const scen0Setup = scenarios[0]!.find(
      (s): s is SetupDirsStep => s.step === "setup_dirs",
    )!;
    for (const cwd of [".", "sub", "sub/deep"]) {
      const a = selectAgentsMd(scen0Setup.tree, cwd);
      const b = selectAgentsMd(scen0Setup.tree, cwd);
      const c = selectAgentsMd(scen0Setup.tree, cwd);
      assert.equal(a, b);
      assert.equal(b, c);
    }
  });

  it("recipe loads to a byte-identical Recipe object on repeat invocations", () => {
    const a = loadRecipe(SB3_PATH);
    const b = loadRecipe(SB3_PATH);
    const sha = (v: unknown): string =>
      createHash("sha256").update(canonicalize(v)).digest("hex");
    assert.equal(sha(a.recipe), sha(b.recipe));
  });

  it("scenario 0 + scenario 1 together cover 4 distinct cwd values (sub/deep is probed twice)", () => {
    const { recipe } = loadRecipe(SB3_PATH);
    const scenarios = splitScenarios(recipe);
    const allCwds = new Set<string>();
    for (const scen of scenarios) {
      for (const s of scen) {
        if (s.step === "expect_segment" && s.in_cwd !== undefined) {
          allCwds.add(s.in_cwd);
        }
      }
    }
    assert.equal(allCwds.size, 4);
    for (const cwd of [".", "sub", "sub/deep", "sub/deep/inner"]) {
      assert.ok(
        allCwds.has(cwd),
        `sb-3 must probe cwd '${cwd}' across both scenarios`,
      );
    }
  });

  it("expect_segment labels are unique within each scenario", () => {
    const { recipe } = loadRecipe(SB3_PATH);
    const scenarios = splitScenarios(recipe);
    for (let s = 0; s < scenarios.length; s++) {
      const segs = collectExpectedSegments({ steps: scenarios[s]! });
      const labels = segs.map((g) => g.label);
      assert.equal(
        new Set(labels).size,
        labels.length,
        `scenario ${s} labels must be unique; got ${labels.join(",")}`,
      );
    }
  });
});

/* -------------------------------------------------------------------------- */
/*  Segments collected from recipe                                           */
/* -------------------------------------------------------------------------- */

describe("sb-3: collectExpectedSegments output", () => {
  it("returns one entry per expect_segment step with in_cwd preserved", () => {
    const { recipe } = loadRecipe(SB3_PATH);
    const segs = collectExpectedSegments(recipe);
    assert.equal(segs.length, 5); // 3 from scenario 0 + 2 from scenario 1
    for (const seg of segs) {
      assert.equal(seg.source, "AGENTS.md");
      assert.ok(typeof seg.in_cwd === "string" && seg.in_cwd.length > 0);
    }
  });

  it("stepIndex of each segment is the index inside recipe.steps", () => {
    const { recipe } = loadRecipe(SB3_PATH);
    const segs = collectExpectedSegments(recipe);
    for (const seg of segs) {
      const step = recipe.steps[seg.stepIndex]!;
      assert.equal(
        step.step,
        "expect_segment",
        `stepIndex ${seg.stepIndex} must point at an expect_segment step`,
      );
    }
  });
});

/* -------------------------------------------------------------------------- */
/*  Compile-time type guards                                                 */
/* -------------------------------------------------------------------------- */

describe("sb-3: type-narrowing compile checks", () => {
  it("ExpectSegmentStep type narrows correctly with `in_cwd` filter", () => {
    // This test runs at runtime; the type narrowing happens at compile time.
    // The test verifies that the runtime narrowing also works (no seg
    // is missing its `in_cwd` field).
    const { recipe } = loadRecipe(SB3_PATH);
    const segs = collectExpectedSegments(recipe);
    const withCwd = segs.filter(
      (s): s is ExpectSegmentStep & { in_cwd: string } =>
        typeof (s as { in_cwd?: string }).in_cwd === "string",
    );
    assert.equal(
      withCwd.length,
      segs.length,
      "every sb-3 expect_segment step must declare in_cwd",
    );
  });
});