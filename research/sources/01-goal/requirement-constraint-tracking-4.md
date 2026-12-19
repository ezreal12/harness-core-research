---
url: https://arxiv.org/abs/2606.14168
title: MUSE: Agentic 3D Scene Authoring via Memory-Grounded Incremental Requirement Satisfaction
fetched_at: 2026-08-31
source_type: arxiv
relevance: requirement-constraint-tracking, completion-criteria
authors: Ruijie Xu, Xinnan Zhu, Jiayu Ying, Daoguo Dong, Yuzhou Ji, Xin Tan
year: 2026
venue: arXiv:2606.14168 (cs.CV)
---

# MUSE: Agentic 3D Scene Authoring via Memory-Grounded Incremental Requirement Satisfaction

## Source page content (arXiv abstract page)

**arXiv ID:** 2606.14168 (v1)
**Submitted:** 12 Jun 2026
**Subjects:** Computer Vision and Pattern Recognition (cs.CV)
**DOI:** https://doi.org/10.48550/arXiv.2606.14168

## Abstract (verbatim)

"Text-driven 3D scene generation is a promising technique for digital content creation, embodied AI simulation, and interactive design, yet practical workflows often require refining, extending, or correcting existing scenes while preserving non-target content. Existing methods can produce realistic and structurally plausible scenes, but they generally lack editability with requirement-level state tracking, so part-level failures often lead to full-scene regeneration or manual intervention. To tackle this challenge, we formulate controllable 3D scene authoring as incremental requirement satisfaction, unifying construction and editing. In this paper, we present MUSE, a memory-grounded multi-agent framework in which an Architect compiles instructions into structured requirements, a Sculptor executes local scene operations, and an Inspector verifies each step while updating Working, Scene, and Skill Memory. To evaluate requirement-level controllability and preservation-aware editing, we introduce AuthorBench, offering 145 constrained construction cases and a 1,584-case preservation-aware editing pool paired with external structured checks. On full construction cases, MUSE improves All-Goal success from 37.9 to 80.7 and surface-constraint fulfillment from 35.0 to 92.6 over the strongest baseline. On a stratified 240-case editing test split, MUSE achieves 49.6 All-Goal success, 99.9 preservation rate, and only 0.6 unintended change rate. Beyond automated metrics, human evaluations on compared local-editing baselines support stronger alignment with user intent, and downstream navigation-proxy tests indicate stronger spatial stability. Combined with ablations validating our memory designs, these results establish MUSE as an effective framework for controllable 3D scene authoring."

## BibTeX / Citation

```bibtex
@misc{xu2026muse,
      title={MUSE: Agentic 3D Scene Authoring via Memory-Grounded Incremental Requirement Satisfaction},
      author={Ruijie Xu and Xinnan Zhu and Jiayu Ying and Daoguo Dong and Yuzhou Ji and Xin Tan},
      year={2026},
      eprint={2606.14168},
      archivePrefix={arXiv},
      primaryClass={cs.CV},
      url={https://arxiv.org/abs/2606.14168},
}
```

## 이 출처가 "요구사항·제약 추적"과 관련된 이유

MUSE는 텍스트 기반 3D 씬 생성을 **점적 요구사항 충족(incremental requirement satisfaction)** 문제로 공식화한다. Architect가 명령을 구조화된 요구로 컴파일하고, Sculptor가 로컬 연산을 실행하며, Inspector가 매 단계를 검증하면서 Working/Scene/Skill 메모리를 갱신한다. AuthorBench의 1,584-case 편집 풀에서 **99.9% 보존율**과 0.6% 의도치 않은 변경률을 보인다. 부분 실패가 전체 재생성으로 이어지지 않게 **요구사항 단위 상태 추적**을 다중 에이전트 메모리와 결합한 사례로, 요구사항 추적과 작업 완료 판정(preserve/change) 양쪽에 직접 관련된다.