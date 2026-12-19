---
url: https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction
title: Compensating Transaction Pattern — verification of compensable vs irreversible steps
fetched_at: 2026-08-31
source_type: docs
relevance: side-effect-verification
authors: ["Microsoft Azure Architecture Center (claytonsiemens77 외)"]
year: 2026
venue: Microsoft Learn (Azure Architecture Center)
---

# Compensating Transaction Pattern — verification of compensable vs irreversible steps

(updated_at: 2026-08-15; document ms.date: 2026-04-16)

## Compensating transaction steps

This approach is similar to the Saga distributed transactions pattern.

Compensating transactions are eventually consistent operations and can fail. The system should **record progress so that it can resume the compensating transaction from the point of failure**. A step might run multiple times when retried, so design each step as an idempotent command.

Sometimes manual intervention is the only way to recover from a failed step. In these situations, the system should raise an alert that includes detailed information about the reason for the failure.

## Problems and considerations

- It might not be easy to determine when a step in an operation that implements eventual consistency fails. A step might not fail immediately but instead get blocked. You might need to implement a **timeout mechanism**.
- It's not easy to generalize compensation logic. A compensating transaction is application specific. It relies on the application having sufficient information to undo the effects of each step in a failed operation.
- Compensating transactions don't always work. **Define the steps in a compensating transaction as idempotent commands** so that you can repeat them if the compensating transaction itself fails.
- The infrastructure that handles the steps must meet the following criteria:
  - It's resilient in both the original operation and the compensating transaction.
  - **It doesn't lose the information required to compensate for a failing step.**
  - **It reliably monitors compensation logic progress.** Compensating transactions run after the original operations commit, and other transactions might change intermediate states. Therefore, ensure that you can correlate and audit both the original operation and its compensation end-to-end.
- A compensating transaction doesn't necessarily return the system data to its state at the start of the original operation. Instead, the transaction **compensates for the work that the operation completes successfully before it failed**.
- The compensating transaction steps don't always reverse the original operation in the exact opposite order. For example, if one data store is more sensitive to inconsistencies than another, undo changes to that store first.

**Crucial verification framing:**

- Retry logic that treats more errors as transient can help minimize failures that trigger a compensating transaction. When a step in an operation that implements eventual consistency fails, handle it as a transient exception and retry the step. Only stop the operation and trigger compensation if the step fails repeatedly or you can't recover it. For more information about retry strategies, see Transient fault handling.
- When you implement a compensating transaction, you face many challenges similar to implementing eventual consistency. For more information, see Minimize coordination.
- **Define clear points of no return and irreversible steps.** In complex workflows, you can't safely or meaningfully undo some operations, such as external side effects or legally binding actions. **Identify compensable versus irreversible steps.** Design the workflow so that irreversible steps occur only after all critical validations succeed.

## When to use this pattern

Use this pattern when:

- A business operation spans multiple steps, services, or data stores and must be undone if a later step fails. This scenario often occurs in long‑running workflows that follow an eventual consistency model and can't rely on atomic transactions.
- Failure recovery often requires domain-specific logic rather than a simple data rollback. Use compensating actions when undoing work requires you to apply business rules, such as canceling reservations or issuing partial refunds.

This pattern might not be suitable when:

- Operations can be safely retried and most failures are transient. Retry logic alone is often sufficient in these cases, and compensating transactions add unnecessary complexity.
- The system can't tolerate temporary inconsistency, or compensation can't reliably restore a valid state. Use strong consistency mechanisms or atomic transactions across all steps instead.

## Azure implementation specifics

Orchestrator in Azure Container Apps coordinates each step of a long-running workflow by sending commands through Azure Service Bus. As each forward step succeeds, the orchestrator records both execution state and the corresponding compensating action in Azure Cosmos DB so that the workflow can be resumed, correlated, and audited.

Compensation is invoked:

- Immediately when a step returns a business error (rule-validation failure) or after technical retries are exhausted and the message is moved to the dead-letter queue.
- When a subsequent client explicitly requests to cancel a completed operation.

If repeated retries still fail, Service Bus moves the message to a dead-letter queue and preserves failure details. The orchestrator raises an alert and emits structured telemetry (failure reason, correlation IDs) to Azure Monitor / Log Analytics / Application Insights.

## Related patterns

- **Transactional Outbox pattern** (Azure Cosmos DB): when compensating transactions need to publish events or commands reliably. It helps ensure that state changes and messages are recorded atomically, which prevents message loss.
- **Saga distributed transactions pattern**: uses compensating transactions for failure recovery.
- **Scheduler Agent Supervisor pattern**: implements resilient systems across distributed services and resources.
- **Retry pattern**: handles transient failures, minimizes the need for compensating transactions.

## 이 출처가 "외부 효과의 성공 여부 확인"과 관련된 이유

Microsoft Learn 패턴은 LLM 에이전트가 만든 외부 효과의 검증·복구를 가장 실무적으로 정리한다. (1) compensable vs irreversible step 분리 — 발주는 보상 가능, 결제 후 송금은 irreversible; (2) 외부 효과 검증에는 timeout + retry + dead-letter queue + correlation ID가 동원됨, (3) Application Insights / Log Analytics로 감사 로그가 강제됨, (4) "compensation은 도메인 규칙"이라는 원칙은 LLM 하네스에서도 동일하게 적용된다. 본문은 외부 효과의 "성공 여부"가 단순 응답 코드(200 OK)가 아니라 compensable / irreversible 분류, retry exhaustion, dead-letter 누적, application-level telemetry로 판정된다는 사실을 명시한다.
