// src/role_envelope/mock_role_envelope_v0.ts — HANDOFF §3 4-field role_envelope_ref mock.
// Implements dev-plan §6.1 exit 33 (persona_id) and exit 52 (4 fields) verbatim.

export interface RoleEnvelopeRef {
  persona_id: string;
  prompt_hash: string;
  rationale: string;
  parent_span_id: string;
}

export function makeMockRoleEnvelope(): RoleEnvelopeRef {
  return {
    persona_id: 'mock',
    prompt_hash: 'a'.repeat(64),
    rationale: 'sf-verifier MVP (HANDOFF §3 mock v0; 12-1-0 dependency deferred)',
    parent_span_id: 'root'
  };
}