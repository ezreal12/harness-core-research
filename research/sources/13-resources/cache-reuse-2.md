---
url: https://github.com/vllm-project/vllm/blob/main/docs/design/prefix_caching.md
title: Automatic Prefix Caching (vLLM Design Doc)
fetched_at: 2026-08-31
source_type: docs
relevance: cache-reuse
authors: vLLM Project (UC Berkeley Sky Computing Lab)
year: 2026
venue: vLLM official design document
---

# Automatic Prefix Caching

## 핵심 아이디어

Prefix caching kv-cache blocks는 LLM inference에서 redundant prompt 계산을 피하는 인기 최적화다. 핵심 아이디어는 단순하다 — 처리된 요청의 kv-cache 블록을 캐시하고, 새 요청이 이전 요청과 같은 prefix를 가지면 이 블록을 재사용한다.

OpenAI, Anthropic 같은 주요 endpoint와 SGLang 같은 오픈소스 프레임워크가 이미 광범위하게 사용한다. 거의 공짜 최적화이며 모델 출력을 바꾸지 않는다.

## vLLM의 해시 기반 접근

각 kv-cache 블록을 다음 컴포넌트로 해시:

- **Parent hash value**: 부모 블록의 해시
- **Block tokens**: 블록 내 토큰 튜플 (해시 충돌 감소)
- **Extra hashes**: LoRA ID, multi-modality input 해시, multi-tenant cache salt

```
Block 1: |<--- block tokens ---->|
Block 2: |<------- prefix ------>| |<--- block tokens --->|
Block 3: |<------------------ prefix -------------------->| |<--- block tokens ---->|
```

## 해시 알고리즘 옵션 (v0.11+)

- `sha256` (기본): Python pickle 사용. 버전 간 재현 불가
- `sha256_cbor`: cbor2 사용. cross-language 호환. **결정론적 캐싱 권장**
- `xxhash`: 128-bit, 더 빠름. 암호학적 보안 X. 충돌 위험 약간 증가
- `xxhash_cbor`: 결정론적 + 빠른 해싱

## Cache Isolation (멀티 테넌트 보안)

`cache_salt` 파라미터로 multi-tenant 환경에서 prefix cache 격리 가능. 동일한 salt를 가진 요청만 캐시 공유 → timing-based 공격 방지. 신뢰 그룹 내부에서는 재사용 가능.

## KV Cache 관리 구조

```
class KVCacheBlock:
    block_id: int        # 불변
    block_hash: BlockHash # 블록 가득 차면 할당, evict 시 reset
    ref_cnt: int         # 현재 사용 중인 요청 수
    prev_free_block, next_free_block  # doubly linked list
```

**핵심 설계**:
1. KVCacheBlock을 초기화 시 한 번에 할당해 Python object 생성 오버헤드 회피
2. doubly linked list로 free queue 직접 구성 → O(1) 이동, 별도 deque 불필요

## Operations

- **Block Allocation**: 새 요청은 prompt 토큰 해시로 computed blocks 조회 → 새 블록은 free queue head에서 pop (LRU evict)
- **Free**: ref_cnt=0이 된 블록만 free queue tail에 역순으로 추가 (마지막 블록이 reuse 확률 낮음)
- **Eviction (LRU)**: free queue head가 cached면 evict

## 이 출처가 "캐시와 결과 재사용"과 관련된 이유

vLLM Automatic Prefix Caching은 **KV cache 블록 단위 재사용**이라는 LLM 캐시의 사실상 표준 구현이다. 90.6k star의 주류 오픈소스 프로젝트에서 직접 운영되는 메커니즘이라 인용 가치가 높다. 캐시와 결과 재사용 항목에서 prompt-level caching과 complement를 이루는 **system-level caching** 사례로 인용된다.
