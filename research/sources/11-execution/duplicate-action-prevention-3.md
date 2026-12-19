---
url: https://blog.langchain.com/3-years-of-graph-engineering-with-langgraph/
title: 3 Years of Graph Engineering with LangGraph
fetched_at: 2026-08-31
source_type: blog
relevance: duplicate-action-prevention
authors: ["Sydney Runkle", "Harrison Chase"]
year: 2026
venue: LangChain Blog (2026-07-22)
---

# 3 Years of Graph Engineering with LangGraph

"Graph engineering" surfaced this weekend. At the end of the day, the goal is to harness the power of LLMs to do useful things for us. Whether you use prompting or agents or loops or graphs, those are implementation details. The reason so many terms exist is that getting LLMs to do work is hard — they are a new type of non-robust, non-deterministic software.

## Modeling agents as graphs

In LangGraph, **nodes** do work — deterministic code, a single LLM call, a tool call, or a full agent with its own internal loop. **Edges** define what happens next — deterministic or conditional based on result, state, or external signal. The graph is effectively a state machine: workflow, the state that moves through it, and the transitions between steps.

Real-world agent workflows often have predictable structure: a support agent classifies an issue before answering or escalating, a coding agent inspects the repository before proposing a change, a compliance workflow requires approval before taking an external action.

## Why agent graphs are usually not DAGs

> "Production agents need cycles: retrying failed tool calls, asking users for missing information, revising answers after validation, calling tools repeatedly until they have enough context, and pausing for human input before resuming. Looping is a core part of agentic systems, so they are likely not DAGs."

This is the duplicate-action-prevention research lens: cycles need **state-aware dedup**, otherwise loops go infinite. LangGraph handles this with built-in cycles plus persistent state so the same external action is not called twice from the same loop body.

## Loops are simple graphs

> "Loop engineering isn't an alternative to graphs, so much as a simple version of them. As David Khourshid put it, a loop is just a directed, cyclic graph. In fact, the LangChain framework, which is based on a simple agentic loop, is built on top of LangGraph."

## Dynamic transitions matter

> "You do not always want to define every edge up front. Sometimes a node decides at runtime how much work to create. Map-reduce is the classic case: split an input into pieces, send each to a worker, then combine the results. The number of workers depends on the input, and you do not know that number in advance."

LangGraph handles this with `Send`, which lets a node route work to one or more downstream nodes dynamically without statically defining every transition.

## What's actually new

Early on, nodes were deterministic code or a single LLM call. Now that agents themselves are reliable enough to trust with real work, a node can be a full agent run — you're orchestrating agents, not just LLM calls.

Coding agents are a good example — they're some of the most effective and impactful agents in production today, and embedding one as a node inside a larger graph is a newly practical pattern. The article demonstrates a docs agent that turns a Slack request into a ready-for-review PR. Each node sits at a different point on the deterministic-to-agentic scale:

- **Fixed steps**: Slack and Linear operations powered by set code and API calls
- **Model steps**: classifier and synthesize use a single LLM call with no tools
- **Agent steps**: reference docs agent and conceptual docs agent complete more open-ended work

The mix of determinism and agency is what makes this docs agent predictable, powerful, and efficient.

## 이 출처가 "중복 행동 방지"와 관련된 이유

이 글은 LLM 에이전트 그래프가 DAG가 아니며 cycle이 불가피하다는 사실을 정면으로 다룬다. cycle이 있다는 것은 곧 "같은 외부 호출을 같은 trajectory에서 중복 실행할 위험"이 있다는 뜻이고, 이를 막는 해법은 LangGraph의 persistent state와 `Send`/command API로 표현된다. 즉, 본문은 LLM 에이전트의 그래프 기반 실행에서 중복 행동 방지(dedup, idempotent cycle, stateful re-entry)가 그래프 자체의 구조적 특성에서 비롯된다는 연구 가설을 뒷받침한다.
