# Anthropic — Prompt engineering overview (testing & evaluation pointer)

- URL: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025-2026 (Anthropic Claude platform)
- license: unknown
- axis: 10

## Key facts
- The official Anthropic guide explicitly recommends **defining success criteria first** before prompt engineering.
- Quote: "If not, spend time establishing that first. Check out **Define success criteria and build evaluations** for tips and guidance."

## Pointers
- The page itself is a hub: detailed techniques (XML, role prompting, thinking, chaining) live in [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Eval-related tutorial: [Develop tests](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)
- The overview acknowledges that **prompt engineering is not always the right lever** — quoting directly: "Not every success criteria or failing eval is best solved by prompt engineering. For example, you can sometimes improve latency and cost more easily by selecting a different model."

## Implication
- Anthropic (as of 2025-2026) treats evaluation as a prerequisite for prompt iteration, but does not provide a benchmark like MT-Bench; instead recommends customer-defined success criteria + empirical testing
- This vendor stance aligns with LangSmith's "offline eval from manually-curated examples" approach for application-specific quality, contrasted with public benchmarks for general capability
