/*
 * report.ts — pretty-print the EvalReport.
 *
 * Three output formats:
 *   - `json`     : raw serialised EvalReport (machine-readable)
 *   - `text`     : CLI default; human-readable, colour-free for piping
 *   - `markdown` : GitHub-flavoured; matches the rubric format used in
 *                  `04-first-task-suite.md` §5
 *
 * The JSON formatter relies on Node's standard `JSON.stringify` with
 * a deterministic indentation. The text/markdown formatters only read
 * the public fields of `EvalReport`.
 */

import type {
  CoverageResult,
  CrossHarnessDiff,
  EvalReport,
  PrivacyResult,
  ReplayResult,
  SchemaResult,
} from "./types.ts";

export type ReportFormat = "json" | "text" | "markdown";

export function formatReport(report: EvalReport, format: ReportFormat): string {
  switch (format) {
    case "json":
      return JSON.stringify(report, null, 2);
    case "text":
      return formatText(report);
    case "markdown":
      return formatMarkdown(report);
  }
}

function formatText(report: EvalReport): string {
  const lines: string[] = [];
  lines.push(`FlowProbe eval runner v${report.runnerVersion}`);
  lines.push(`timestamp: ${report.timestamp}`);
  lines.push(`overall: ${report.pass ? "PASS" : "FAIL"}`);
  lines.push("");
  lines.push(`[schema]    ${reportText(report.results.schema.valid)}`);
  lines.push(`[coverage]  ${reportText(report.results.coverage.passed)}`);
  lines.push(`[replay]    ${reportText(report.results.replay.stable)}`);
  lines.push(`[privacy]   ${reportText(report.results.privacy.clean)}`);
  if (report.results.crossHarness) {
    lines.push(
      `[cross-h]   ${reportText(report.results.crossHarness.passed)}`,
    );
  }
  lines.push("");
  lines.push(`passed: ${report.summary.passed.join(", ") || "(none)"}`);
  lines.push(`failed: ${report.summary.failed.join(", ") || "(none)"}`);

  const schemaDetail = formatSchemaDetail(report.results.schema);
  if (schemaDetail) {
    lines.push("");
    lines.push("--- schema errors ---");
    lines.push(schemaDetail);
  }

  const coverageDetail = formatCoverageDetail(report.results.coverage);
  if (coverageDetail) {
    lines.push("");
    lines.push("--- coverage ---");
    lines.push(coverageDetail);
  }

  const replayDetail = formatReplayDetail(report.results.replay);
  if (replayDetail) {
    lines.push("");
    lines.push("--- replay ---");
    lines.push(replayDetail);
  }

  const privacyDetail = formatPrivacyDetail(report.results.privacy);
  if (privacyDetail) {
    lines.push("");
    lines.push("--- privacy violations ---");
    lines.push(privacyDetail);
  }

  if (report.results.crossHarness) {
    const diffDetail = formatCrossHarnessDetail(report.results.crossHarness);
    if (diffDetail) {
      lines.push("");
      lines.push("--- cross-harness ---");
      lines.push(diffDetail);
    }
  }

  return lines.join("\n");
}

function formatMarkdown(report: EvalReport): string {
  const lines: string[] = [];
  lines.push(`# FlowProbe eval report (v${report.runnerVersion})`);
  lines.push("");
  lines.push(`- **timestamp**: \`${report.timestamp}\``);
  lines.push(`- **overall**: ${report.pass ? "PASS" : "FAIL"}`);
  lines.push("");
  lines.push("| check | result |");
  lines.push("|---|---|");
  lines.push(`| schema | ${report.results.schema.valid ? "PASS" : "FAIL"} |`);
  lines.push(`| coverage | ${report.results.coverage.passed ? "PASS" : "FAIL"} |`);
  lines.push(`| replay | ${report.results.replay.stable ? "PASS" : "FAIL"} |`);
  lines.push(`| privacy | ${report.results.privacy.clean ? "PASS" : "FAIL"} |`);
  if (report.results.crossHarness) {
    lines.push(
      `| cross-harness | ${report.results.crossHarness.passed ? "PASS" : "FAIL"} |`,
    );
  }
  lines.push("");

  if (report.results.coverage.requiredAbsent.length > 0) {
    lines.push("## Required events absent");
    lines.push(
      "- " + report.results.coverage.requiredAbsent.map((t) => `\`${t}\``).join(", "),
    );
    lines.push("");
  }
  if (report.results.coverage.optionalAbsentUnmarked.length > 0) {
    lines.push("## Optional events absent (silent)");
    lines.push(
      "- " +
        report.results.coverage.optionalAbsentUnmarked
          .map((t) => `\`${t}\``)
          .join(", "),
    );
    lines.push("");
  }
  if (report.results.privacy.violations.length > 0) {
    lines.push("## Privacy violations");
    lines.push("| line | event | field | policy | reason | sample |");
    lines.push("|---|---|---|---|---|---|");
    for (const v of report.results.privacy.violations) {
      lines.push(
        `| ${v.line} | ${v.eventType ?? "-"} | \`${v.fieldPath}\` | \`${v.policy}\` | ${v.reason} | \`${v.sample}\` |`,
      );
    }
    lines.push("");
  }
  return lines.join("\n");
}

function reportText(passed: boolean): string {
  return passed ? "PASS" : "FAIL";
}

function formatSchemaDetail(r: SchemaResult): string {
  if (r.errors.length === 0) return "";
  return r.errors
    .map((e) => {
      const line = e.line !== null ? `line ${e.line}` : "envelope";
      const evt =
        e.eventType !== null
          ? ` event=${e.eventType}${e.eventId ? `/${e.eventId}` : ""}`
          : "";
      return `${line}${evt}: ${e.message ?? "schema violation"} @ ${e.instancePath || "<root>"}`;
    })
    .join("\n");
}

function formatCoverageDetail(r: CoverageResult): string {
  const lines: string[] = [];
  if (r.requiredCovered.length > 0) {
    lines.push(`required covered: ${r.requiredCovered.join(", ")}`);
  }
  if (r.requiredAbsent.length > 0) {
    lines.push(`required absent:  ${r.requiredAbsent.join(", ")}`);
  }
  if (r.optionalCovered.length > 0) {
    lines.push(`optional covered: ${r.optionalCovered.join(", ")}`);
  }
  if (r.optionalAbsentMarked.length > 0) {
    lines.push(`optional absent (marked):   ${r.optionalAbsentMarked.join(", ")}`);
  }
  if (r.optionalAbsentUnmarked.length > 0) {
    lines.push(`optional absent (silent):   ${r.optionalAbsentUnmarked.join(", ")}`);
  }
  return lines.join("\n");
}

function formatReplayDetail(r: ReplayResult): string {
  const lines: string[] = [];
  lines.push(`input sha256: ${r.inputSha256}`);
  lines.push(`runs:         ${r.count}`);
  for (let i = 0; i < r.replaySha256s.length; i++) {
    lines.push(`  run ${i + 1}: ${r.replaySha256s[i]}`);
  }
  for (const note of r.notes) lines.push(`note: ${note}`);
  return lines.join("\n");
}

function formatPrivacyDetail(r: PrivacyResult): string {
  if (r.violations.length === 0) return "";
  return r.violations
    .map(
      (v) =>
        `${v.file}:${v.line} ${v.eventType ?? "-"}/${v.eventId ?? "-"} field=${v.fieldPath} policy=${v.policy} sample="${v.sample}"`,
    )
    .join("\n");
}

function formatCrossHarnessDetail(r: CrossHarnessDiff): string {
  const lines: string[] = [];
  lines.push(`harnesses:    ${r.harnesses.join(", ")}`);
  lines.push("field-group coverage:");
  for (const [group, byHarness] of Object.entries(r.fieldGroupCoverage)) {
    const cell = r.harnesses
      .map((h) => `${h}=${byHarness[h]?.covered ? "Y" : "N"}`)
      .join(" ");
    lines.push(`  ${group.padEnd(18)} ${cell}`);
  }
  lines.push("source enum coverage:");
  for (const [src, byHarness] of Object.entries(r.sourceEnumCoverage)) {
    const cell = r.harnesses
      .map((h) => `${h}=${byHarness[h] ? "Y" : "N"}`)
      .join(" ");
    lines.push(`  ${src.padEnd(18)} ${cell}`);
  }
  lines.push("tokens:");
  for (const [h, t] of Object.entries(r.tokens)) lines.push(`  ${h}: ${t}`);
  for (const note of r.notes) lines.push(`note: ${note}`);
  return lines.join("\n");
}
