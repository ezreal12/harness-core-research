---
url: https://en.wikipedia.org/wiki/Saga_pattern
title: Long-running transaction (a.k.a. Saga pattern) — Wikipedia
fetched_at: 2026-08-31
source_type: docs
relevance: side-effect-verification
authors: ["Wikipedia contributors"]
year: 2026
venue: Wikipedia
---

# Long-running transaction (Saga pattern)

> Long-running transactions (also known as the **saga interaction pattern**) are computer database transactions that avoid locks on non-local resources, use **compensation** to handle failures, potentially aggregate smaller ACID transactions (also referred to as atomic transactions), and typically use a **coordinator** to complete or abort the transaction. In contrast to rollback in ACID transactions, compensation **restores the original state, or an equivalent, and is business-specific**. For example, the **compensating action for making a hotel reservation is canceling that reservation**.

## Origins

A number of protocols have been specified for long-running transactions using Web services within business processes:

- OASIS Business Transaction Processing
- WS-CAF

These protocols use a coordinator to mediate the successful completion or use of compensation in a long-running transaction.

## See also

- Compensating transaction
- Long-lived transaction
- Optimistic concurrency control

## References

1. Garcia-Molina, Hector; Salem, Kenneth (7 January 1987). "SAGAS". Princeton, NJ: Department of Computer Science Princeton University. Archived from the original (PDF) on 2022-03-08. https://web.archive.org/web/20220308200802/ftp://ftp.cs.princeton.edu/reports/1987/070.pdf
2. Rotem-Gal-Oz, Arnon (September 24, 2012). "5.4 Saga". *SOA Patterns* (1st ed.). Manning Publications. ISBN 978-1933988269. Archived from the original (PDF) on August 7, 2013. https://web.archive.org/web/20130807120232/http://www.rgoarchitects.com/Files/SOAPatterns/Saga.pdf
3. OASIS Business Transactions TC.
4. OASIS Web Services Composite Application Framework (WS-CAF) TC.

## 이 출처가 "외부 효과의 성공 여부 확인"과 관련된 이유

사가 패턴은 LLM 에이전트가 만들 수 있는 다단계 외부 효과의 검증·복구의 표준 학술 배경이다. Wikipedia 정의는 (1) compensation은 business-specific — 단순 rollback이 아니라 도메인 규칙으로 외부 효과를 검증, (2) compensable step과 irreversible step을 명확히 구분해야 외부 효과의 경계를 알 수 있고, (3) coordinator가 각 단계의 성공 여부를 결정한다는 점을 명시한다. 본문은 LLM 에이전트가 multi-step 외부 효과를 만들 때 "각 단계가 성공했는지"를 정형화하는 검증 패턴의 기초가 saga에 있다는 사실을 확인해준다.
