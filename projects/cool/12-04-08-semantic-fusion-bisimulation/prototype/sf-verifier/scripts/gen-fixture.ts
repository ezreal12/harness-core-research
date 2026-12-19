// scripts/gen-fixture.ts — Deterministic SF Verifier fixture generator.
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { generateDeterministicKeypair, signEventSync } from '../src/envelope/ed25519.ts';
import { JCS, Hstate } from '../src/envelope/canonical.ts';

function makeRng(seed: number): () => number {
  let s = seed | 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 0x100000000;
  };
}

let uuidCounter = 0;
function uuidv7(rng: () => number): string {
  uuidCounter++;
  const ts = Date.UTC(2026, 8, 10, 0, 0, 0) + uuidCounter * 1000;
  const rand = Math.floor(rng() * 0x100000000);
  const hex = (n: number, len: number): string => n.toString(16).padStart(len, '0').slice(-len);
  return (
    hex(ts, 8) +
    '-' +
    hex((rand >>> 16) & 0xfff | 0x7000, 4) +
    '-' +
    hex((rand >>> 0) & 0x3fff | 0x8000, 4) +
    '-' +
    hex(Math.floor(rng() * 0x10000), 4) +
    '-' +
    hex(Math.floor(rng() * 0x100000000), 8) +
    hex(Math.floor(rng() * 0x10000), 4)
  );
}

interface AgentState {
  agent_id: string;
  seq: number;
  lamport: number;
  slice_id: string;
  secret_key_b64: string;
  public_key_b64: string;
}

interface TraceConfig {
  numAgents: number;
  numEvents: number;
  seed: number;
  failureInjections: number;
  ontologyKeys: Record<string, string>;
  sliceAgent: Record<string, string>;
  imports: { from_key: string; to_key: string }[];
  init: Record<string, number>;
}

const KEY_DOMAIN: Record<string, [number, number]> = { x: [0, 100], y: [0, 100], z: [0, 100], cy: [0, 100], score: [0, 1000] };
const NUM_AGENTS = 25;
const NUM_EVENTS = 1000;
const SEED = 42;

function defaultConfig(): TraceConfig {
  const sliceAgent: Record<string, string> = {};
  const ontologyKeys: Record<string, string> = {};
  for (let i = 0; i < NUM_AGENTS; i++) {
    const sliceId = `s${i.toString().padStart(2, '0')}`;
    const agentId = `A${i.toString().padStart(2, '0')}`;
    sliceAgent[sliceId] = agentId;
    ontologyKeys[`k${i}`] = sliceId;
  }
  return {
    numAgents: NUM_AGENTS,
    numEvents: NUM_EVENTS,
    seed: SEED,
    failureInjections: 2,
    ontologyKeys,
    sliceAgent,
    imports: [
      { from_key: 'k0', to_key: 'k1' },
      { from_key: 'k5', to_key: 'k6' }
    ],
    init: Object.fromEntries(Object.keys(ontologyKeys).map((k) => [k, 0]))
  };
}

async function generateTrace(cfg: TraceConfig, opts: { crashAgent?: string } = {}): Promise<{ header: unknown; events: unknown[] }> {
  const rng = makeRng(cfg.seed);
  const agents: AgentState[] = [];
  for (const [sliceId, agentId] of Object.entries(cfg.sliceAgent)) {
    const seedBytes = new Uint8Array(32);
    const seedView = new DataView(seedBytes.buffer);
    seedView.setUint32(0, cfg.seed, false);
    seedView.setUint32(4, parseInt(sliceId.slice(1), 10), false);
    const kp = await generateDeterministicKeypair(seedBytes);
    agents.push({
      agent_id: agentId,
      seq: 0,
      lamport: 0,
      slice_id: sliceId,
      secret_key_b64: kp.secretKey,
      public_key_b64: kp.publicKey
    });
  }

  const events: unknown[] = [];
  const globalState: Record<string, number> = { ...cfg.init };
  let lamportClock = 0;
  let insertedCrash = 0;

  for (let e = 0; e < cfg.numEvents; e++) {
    const agent = agents[Math.floor(rng() * agents.length)];
    if (!agent) throw new Error('no agents');
    agent.seq += 1;
    lamportClock += 1;
    agent.lamport = Math.max(agent.lamport + 1, lamportClock);

    let kind: 'write' | 'crash' = 'write';
    if (insertedCrash < cfg.failureInjections && opts.crashAgent === agent.agent_id && e % 200 === 100) {
      kind = 'crash';
      insertedCrash += 1;
    }

    const writes: Record<string, number> = {};
    const sliceKeys = Object.entries(cfg.ontologyKeys).filter(([, s]) => s === agent.slice_id).map(([k]) => k);
    if (kind === 'write' && sliceKeys.length > 0) {
      const k = sliceKeys[Math.floor(rng() * sliceKeys.length)];
      if (k) {
        const dom = KEY_DOMAIN[k] ?? [0, 100];
        const cur = globalState[k] ?? 0;
        const newVal = cur + 1;
        if (newVal <= dom[1]) writes[k] = newVal;
      }
    }

    for (const [k, v] of Object.entries(writes)) globalState[k] = v;

    const sliceState: Record<string, number> = {};
    for (const [k, s] of Object.entries(cfg.ontologyKeys)) {
      if (s === agent.slice_id) sliceState[k] = globalState[k] ?? 0;
    }

    const eventId = uuidv7(rng);
    const stateHash = Hstate(sliceState);
    const scopedEvent: Record<string, unknown> = {
      event_id: eventId,
      slice_id: agent.slice_id,
      payload: {
        agent_id: agent.agent_id,
        seq: agent.seq,
        lamport: agent.lamport,
        op: { kind, writes },
        state_after_hash: stateHash
      },
      ts_ns: e * 1000
    };
    const sigB64 = signEventSync(scopedEvent, agent.secret_key_b64);
    events.push({
      scoped_event: scopedEvent,
      signature: { algorithm: 'ed25519' as const, pubkey_id: agent.agent_id, signature_b64: sigB64 }
    });
    lamportClock = agent.lamport;
  }

  const agentPubkeys: Record<string, string> = {};
  for (const a of agents) agentPubkeys[a.agent_id] = a.public_key_b64;
  const ontologyHash = createHash('sha256').update(JCS(cfg.ontologyKeys)).digest('hex');

  const header = {
    schema: 'sf-trace/1',
    trace_id: uuidv7(makeRng(cfg.seed + 1)),
    mode: 'deterministic',
    ontology: {
      version: 'sf.ontology/1',
      keys: Object.fromEntries(
        Object.entries(cfg.ontologyKeys).map(([k, s]) => [k, {
          slice: s,
          type: 'int',
          domain: { pred: 'int_range', min: KEY_DOMAIN[k]?.[0] ?? 0, max: KEY_DOMAIN[k]?.[1] ?? 100 }
        }])
      ),
      slices: Object.fromEntries(Object.entries(cfg.sliceAgent).map(([s, a]) => [s, { owner_agent: a }])),
      imports: cfg.imports,
      init: cfg.init
    },
    ontology_hash: ontologyHash,
    agent_pubkeys: agentPubkeys,
    rules: [
      { rule_id: 'R1', property: 'safety', scope_slice: 's00', predicate: JSON.stringify({ op: 'ALWAYS', p: { op: 'cmp', key: 'k0', rel: 'le', rhs: 100 } }) }
    ],
    role_envelope_ref: { persona_id: 'mock', prompt_hash: 'a'.repeat(64), rationale: 'e2e fixture', parent_span_id: 'root' }
  };

  return { header, events };
}

async function main(): Promise<void> {
  const cfg = defaultConfig();
  const outDir = resolve('<REPO_ROOT>/projects/cool/12-04-08-semantic-fusion-bisimulation/prototype/sf-verifier/recipes');
  mkdirSync(outDir, { recursive: true });

  const mainResult = await generateTrace(cfg, { crashAgent: 'A07' });
  const mainPath = resolve(outDir, 'sf-det-search-rescue.jsonl');
  writeFileSync(mainPath, JSON.stringify(mainResult.header) + '\n' + mainResult.events.map((e) => JSON.stringify(e)).join('\n') + '\n');
  console.log(`main: ${mainResult.events.length} events -> ${mainPath}`);

  const adv1 = await generateTrace(cfg);
  const adv1Events = adv1.events as Array<{ scoped_event: { slice_id: string } }>;
  if (adv1Events[5]) adv1Events[5].scoped_event.slice_id = 's01';
  const adv1Path = resolve(outDir, 'sf-det-search-rescue.adv1.jsonl');
  writeFileSync(adv1Path, JSON.stringify(adv1.header) + '\n' + adv1.events.map((e) => JSON.stringify(e)).join('\n') + '\n');
  console.log(`adv1: ${adv1.events.length} events -> ${adv1Path}`);

  const adv2 = await generateTrace(cfg);
  const adv2Events = adv2.events as Array<{ scoped_event: { payload: { state_after_hash: string } } }>;
  if (adv2Events[10]) adv2Events[10].scoped_event.payload.state_after_hash = 'f'.repeat(64);
  const adv2Path = resolve(outDir, 'sf-det-search-rescue.adv2.jsonl');
  writeFileSync(adv2Path, JSON.stringify(adv2.header) + '\n' + adv2.events.map((e) => JSON.stringify(e)).join('\n') + '\n');
  console.log(`adv2: ${adv2.events.length} events -> ${adv2Path}`);

  const adv3 = await generateTrace(cfg);
  const adv3Events = adv3.events as Array<{ scoped_event: { payload: { lamport: number } } }>;
  if (adv3Events[20]) adv3Events[20].scoped_event.payload.lamport = 1;
  const adv3Path = resolve(outDir, 'sf-det-search-rescue.adv3.jsonl');
  writeFileSync(adv3Path, JSON.stringify(adv3.header) + '\n' + adv3.events.map((e) => JSON.stringify(e)).join('\n') + '\n');
  console.log(`adv3: ${adv3.events.length} events -> ${adv3Path}`);
}

main().catch((e) => { console.error(e); process.exit(1); });