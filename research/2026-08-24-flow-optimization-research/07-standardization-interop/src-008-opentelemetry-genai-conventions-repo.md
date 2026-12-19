---
id: src-008
fetched_at: 2026-08-24T11:39:00Z
url: https://github.com/open-telemetry/semantic-conventions-genai
canonical_url: https://github.com/open-telemetry/semantic-conventions-genai
source_type: oss-code
title: OpenTelemetry semantic-conventions-genai repository
authors: []
organization: OpenTelemetry (CNCF) / OpenTelemetry GenAI SIG
published_or_released: access only — active repository
relevance_axes: ["07"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "GitHub repository landing page. Repo: 621 commits, 277 stars, 82 forks, 137 open issues, 48 open PRs. Folders: .github, changelog.d, docs, model, policies, reference, templates/registry"
---

# 원문 발췌 / 본문

> The repository defines Semantic Conventions for Generative AI, covering spans, metrics, and events for GenAI clients, MCP (Model Context Protocol), and provider-specific conventions (e.g., OpenAI).

> It extends the core OpenTelemetry Semantic Conventions using Weaver for dependency management.

> Human-readable docs live in the `docs/` folder, mostly generated from YAML definitions in the `model/` folder.

**Repository metadata**

- 621 commits, 277 stars, 82 forks
- 137 open issues, 48 open pull requests
- Sub-directories: `.github`, `changelog.d`, `docs`, `model`, `policies`, `reference`, `templates/registry`

**Notable content scope**

The README references GenAI spans/metrics/events, MCP-specific conventions, and provider-specific conventions (e.g., OpenAI). The Schema URL is listed as `TODO` (not yet specified).

# 우리 프로젝트와의 연결

> 표준화 축의 "공통 어휘"가 만들어지는 위치. 본 프로젝트가 하네스 runtime에서 OTLP exporter를 붙여 (6) 블랙박스 관측을 수행한다면, 이 저장소의 `model/` YAML이 정의하는 span/attribute/event 명세를 그대로 따라야 한다. 특히 "MCP-specific conventions"이 별도로 존재한다는 점은 MCP가 단순히 도구 호출이 아니라 OTel span 한 종류로 인식됨을 의미하며, src-002의 MCP sampling deprecation → OTel logging 이관 결정과 직접 연결된다.

# 추후 검증 필요

> 1) Schema URL이 `TODO`인 점 → 본 프로젝트가 exporter를 고정 schema URL로 검증할 때의 위험. 2) 137 open issues / 48 PRs 규모는 활발한 변경 중이므로 본 프로젝트의 atlas에 attribute 키를 박을 때 changelog 트래킹이 필수. 3) `model/` YAML 본문은 직접 fetch하여 실제 span kind(event name)와 attribute stability를 확인해야 함.
