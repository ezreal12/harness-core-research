---
url: https://docs.langchain.com/langsmith/annotation-queues
title: Use annotation queues (LangSmith)
fetched_at: 2026-08-31
source_type: docs
relevance: accuracy-regression-analysis
authors: LangChain
year: 2026
venue: LangChain Docs
---

# Use annotation queues

Annotation queues give human reviewers a focused workflow for attaching feedback to specific runs or threads. While you can always annotate traces inline, annotation queues let you group runs and threads together, prescribe rubrics, and track reviewer progress. Reviewing an entire thread lets you evaluate a full multi-turn conversation, capturing quality signals that a single run cannot.

LangSmith supports two queue styles:

- Single-run annotation queues: present one queue item at a time, either a run or a thread, and let reviewers submit any rubric feedback you configure. For run items, single-run queues also support assertions to capture acceptance criteria for offline evaluation.
- Pairwise annotation queues (PAQs): present two runs side-by-side so reviewers can quickly decide which output is better (or if they are equivalent) against the rubric items you define.

## Single-run annotation queues

A queue can contain a mix of run items and thread items. A thread item represents an entire conversation and is reviewed against the same rubric as a run item.

Run items and thread items support different capabilities:

| Capability | Run items | Thread items |
|---|---|---|
| Rubric feedback | Yes | Yes |
| Reviewer notes | Yes | No |
| Assertions | Yes | No |
| Add to Dataset | Yes | Yes |
| Default dataset | Yes | No |
| Automation rules | Yes | Yes |

### Create a single-run queue

1. Navigate to Annotation Queues in the left navigation.
2. Click + Annotation Queue in the top-left corner to open the Create Annotation Queue panel.
3. Fill in the Name and Description, optionally select an Application, optionally Select a default dataset.
4. Draft some high-level Instructions for your annotators.
5. Click + Add a feedback rubric to add feedback keys.

### Collaborator settings

- All workspace members review each run.
- Enable reservations on runs.
- Number of reviewers per run.
- Use assigned reviewers.

### Assign runs and threads to a single-run queue

- From the Details view: in a tracing project, click into any row to open the side panel in the Details view. Click + Add, then Add to Annotation Queue in the top-right.
- From the Traces or Runs tab: select items with checkboxes. Click Add to Annotation Queue at the bottom.
- From the Threads tab: select items with checkboxes. Click Add to Annotation Queue at the bottom.
- Automation rules: Set up a rule to automatically assign runs or threads that match a filter (e.g., errors or low user scores) into a queue.
- Datasets & Experiments: select one or more experiments and click Annotate.

### Review a single-run queue

- Run items: Inspect inputs and outputs. Add Reviewer Notes, score Feedback criteria, or mark the item as reviewed. To build a dataset, edit the run's input and output to create a corrected reference example and click Add to Dataset. You can also write Assertions directly in the review side panel and save them as the example's expected output.
- Thread items: The center pane displays the thread's conversation transcript. Read the transcript and score its rubric Feedback criteria. Click View item to open the thread in the conversation peek.

## Pairwise annotation queues (PAQs)

Pairwise annotation queues (PAQs) present two runs side-by-side so reviewers can quickly decide which output is better (or if they are equivalent) against the rubric items you define. They are designed for fast A/B comparisons between two experiments (often a baseline vs. a candidate model) and must be created from the Datasets & Experiments pages. Pairwise queues use run comparisons only; they do not enqueue thread items.

### Create a pairwise queue

1. Navigate to Datasets & Experiments, open a dataset, and select exactly two experiments.
2. Click Annotate. In the popover, choose Add to Pairwise Annotation Queue.
3. Decide whether to send the experiments to an existing pairwise queue or create a new one.
4. Provide queue details: name, description, instructions & rubrics, collaborator settings.
5. Submit the form. LangSmith immediately pairs runs from the two experiments and populates the queue.

### Review a pairwise queue

1. From Annotation queues, select the pairwise queue you want to review.
2. Each queue item displays Run A on the left and Run B on the right, along with your rubric.
3. For every rubric item: choose A is better, B is better, or Equal.
4. Use hotkeys A, B, or E to lock in your choice.
5. Once you finish all rubric items, press Done (or Enter on the final rubric item) to advance to the next comparison.

## 출처가 "정확도 저하 원인 분석"과 관련된 이유

Annotation queue는 (1) 단일 run 또는 thread 단위로 rubric feedback을 받고, (2) pairwise A/B 비교로 모델/프롬프트 회귀를 탐지, (3) review 결과를 dataset에 추가해 ground-truth를 축적한다. 자동 rule로 error/낮은 점수 run만 queue로 보내 사람 검수를 강제할 수 있어, 정확도 회귀 분석의 ground-truth 라벨링 단계로 적합하다.