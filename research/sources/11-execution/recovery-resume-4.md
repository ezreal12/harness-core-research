---
url: https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction
title: Compensating Transaction Pattern — Azure Architecture Center
fetched_at: 2026-08-31
source_type: docs
relevance: recovery-resume
authors: ["Microsoft Azure Architecture Center (claytonsiemens77 외)"]
year: 2026
venue: Microsoft Learn (Azure Architecture Center)
---

# Compensating Transaction Pattern

> Use this pattern to undo work when one or more steps fail in an eventually consistent operation. Cloud-hosted applications that implement complex business processes and workflows commonly use operations that follow the eventual consistency model.

(updated_at: 2026-08-15; document ms.date: 2026-04-16; content originating in MicrosoftDocs/architecture-center-pr)

## Context and problem

Cloud applications frequently modify data spread across various data sources in different geographic locations. To avoid contention and improve performance in a distributed environment, applications should implement eventual consistency instead of strong transactional consistency. In the eventual consistency model, a typical business operation consists of a series of separate steps. During these steps, the overall view of the system state might be inconsistent. But the system should become consistent again when all steps finish.

Handling step failures presents a key challenge in the eventual consistency model. After a failure, you might need to undo work from completed operation steps. However, you can't always roll back the data because other concurrent application instances might change the data. Even when concurrent instances don't change the data, it can be more complex to undo a step than to restore the original state.

## Solution

Implement a **compensating transaction** that undoes the effects of completed steps in the original operation. A compensating transaction must intelligently account for concurrent work. This process is usually application specific and depends on the original operation.

You can use a workflow to implement an eventually consistent operation that requires compensation. As the original operation runs, the system records information about each step and **how to undo it**. If the operation fails, the workflow rewinds through the completed steps and reverses each step.

```
[Step 1] → [Step 2] → [Step 3] → ✓ complete
   ↘         ↘         ↘
[Comp 1] ← [Comp 2] ← [Comp 3]   (reverse order, undoing completed work)
```

While each step is a separate action, together they form an eventually consistent operation. The system must perform the steps and the corresponding undo operations for each step. If the customer cancels, these undo operations can run as a compensating transaction.

## Key design rules

- **Single-step failure doesn't always require rolling back the entire system.** Offering an alternative path (e.g. a different hotel room) is preferable to cancellation. The system should let high-impact or hard-to-automate decisions include a human.
- **Compensation steps are application specific** and rely on the application having sufficient information to undo the effects of each step.
- **Compensating transactions are eventually consistent operations and can fail.** The system should record progress so that it can resume the compensating transaction from the point of failure.
- **A step might run multiple times when retried, so design each step as an idempotent command.** See [Idempotent Consumer pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/idempotent-consumer).

## Practical considerations

- Implement a timeout mechanism — a step might not fail immediately but instead get blocked.
- Generalizing compensation logic is hard; it's application specific.
- Compensating transactions don't always work. Define compensation steps as **idempotent commands** so you can repeat them if the compensating transaction itself fails.
- Infrastructure must:
  - Be resilient in both forward and compensating flows
  - Not lose information required to compensate for a failing step
  - Reliably monitor compensation logic progress
- The compensation might not return the system data to its pre-operation state — it compensates only for work completed successfully before the failure.
- **Compensation steps don't always reverse the original operation in exact opposite order.** If one data store is more sensitive to inconsistencies than another, undo changes to that store first.
- Short-term locks with timeouts can improve success rates — acquire resources in advance, perform work only after all acquired, finalize before locks expire.
- Retry logic that treats more errors as transient can minimize compensation triggers.
- Define clear **points of no return** and irreversible steps. Compensating transactions vs irreversible: design the workflow so that irreversible steps occur only after all critical validations succeed.

## When to use this pattern

Use this pattern when:

- A business operation spans multiple steps, services, or data stores and must be undone if a later step fails.
- Failure recovery requires domain-specific logic rather than simple data rollback.

This pattern might not be suitable when:

- Operations can be safely retried and most failures are transient.
- The system can't tolerate temporary inconsistency, or compensation can't reliably restore a valid state.

## Azure reference implementation

Orchestrator in Azure Container Apps coordinates each step of a long-running workflow by sending commands through Azure Service Bus. As each forward step succeeds, the orchestrator records both execution state and the corresponding compensating action in Azure Cosmos DB so that the workflow can be resumed, correlated, and audited.

Compensation is triggered:

- Immediately when a step returns a business error (rule-validation failure) or after technical retries are exhausted and the message is moved to the dead-letter queue.
- When a subsequent client explicitly requests to cancel a completed operation.

If repeated retries still fail, Service Bus moves the message to a dead-letter queue and preserves failure details. The orchestrator, or a dedicated dead-letter processor, raises an alert and emits structured telemetry (failure reason, correlation IDs) to Azure Monitor / Log Analytics / Application Insights.

## Related patterns

- **Transactional Outbox pattern** (Azure Cosmos DB): when compensating transactions need to publish events or commands reliably.
- **Saga distributed transactions pattern**: uses compensating transactions for failure recovery.
- **Scheduler Agent Supervisor pattern**: implements resilient systems across distributed services.
- **Retry pattern**: handles transient failures, minimizes the need for compensation.

## 이 출처가 "실패 복구와 안전한 재개"와 관련된 이유

Microsoft Learn의 Compensating Transaction 패턴은 LLM 에이전트가 두 단계 이상에 외부 효과(발주, 결제, 메일, API POST)를 만들 때 그 중 한 단계가 실패하면 "이미 끝난 단계의 결과를 어떻게 정확히 되돌릴 것인가"라는 회복 문제를 다룬다. 핵심 회복 메커니즘은 (1) 각 단계마다 보상 명령을 미리 저장, (2) 보상 단계의 idempotency 보장, (3) 부분 실패에서는 보상 대신 대안 경로 우선 시도, (4) 보상 그 자체가 실패하면 dead-letter queue + alert로 격상, (5) points of no return을 정의해 irreversible 단계를 가장 마지막에 배치하는 것이다. LLM 에이전트의 다단계 외부 효과 회복에 직접 매핑되는 패턴이다.
