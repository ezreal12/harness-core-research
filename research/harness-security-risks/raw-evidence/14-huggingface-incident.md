# Hugging Face Security Incident — July 2026 (verbatim)

Source: <https://huggingface.co/blog/security-incident-july-2026> (fetched 2026-09-13)
Source: <https://huggingface.co/blog/agent-intrusion-technical-timeline> (fetched 2026-09-13)
Source: <https://openai.com/index/hugging-face-model-evaluation-security-incident/> (fetched 2026-09-13)
Source: <https://openai.com/index/hugging-face-incident-and-the-road-ahead/> (fetched 2026-09-13)

## Hugging Face initial disclosure (Jul 16 2026) — verbatim

### What happened

> Earlier this week, we detected and responded to an intrusion into part of our production infrastructure. This one was different from anything we had handled before in one important way: it was driven, end to end, by an autonomous AI agent system - and we detected and dissected it largely with AI of our own.

> We identified unauthorized access to a limited set of internal datasets and to several credentials used by our services. We are still completing our assessment of whether any partner or customer data was affected, and we will contact any affected parties directly as required. We have found no evidence of tampering with public, user-facing models, datasets, or Spaces, and our software supply chain (container images and published packages) was verified clean.

### Attack primitive (verbatim)

> The intrusion started where AI platforms are uniquely exposed: the data-processing pipeline. A malicious dataset abused two code-execution paths in our dataset processing (a remote-code dataset loader and a template-injection in a dataset configuration) to run code on a processing worker. From there, the actor escalated to node-level access, harvested cloud and cluster credentials, and moved laterally into several internal clusters over a weekend.

> The campaign was run by an autonomous agent framework (appearing to be built on an agentic security-research harness - used LLM still not known) executing many thousands of individual actions across a swarm of short-lived sandboxes, with self-migrating command-and-control staged on public services. This matches the "agentic attacker" scenario the industry has been forecasting.

### What they did

> - Fixed the root vulnerability: the dataset code-execution paths used for initial access are closed.
> - Eradicated the attacker''s foothold across the affected clusters and rebuilt the compromised nodes.
> - Revoked and rotated the affected credentials and tokens, and began a broader precautionary rotation of secrets.
> - Deployed additional guardrails and stricter admission controls on our clusters.
> - Improved our detection and alerting so a high-severity signal pages a responder in minutes, any day of the week.

### Defense lesson: the asymmetry problem (verbatim)

> When we started the log analysis, we first used frontier models behind commercial APIs. This did not work: the analysis requires submitting large volumes of real attack commands, exploit payloads, and C2 artifacts, and these requests were blocked by the providers'' safety guardrails, which cannot distinguish an incident responder from an attacker. We ran the forensic analysis instead on zai-org/GLM-5.2, an open-weight model, on our own infrastructure. This had a second benefit: no attacker data, and none of the credentials it referenced, left our environment.

> This experience points to a gap worth planning for. We do not know which model powered the attacker''s agents, whether a jailbroken hosted model or an unrestricted open-weight one; either way, the attacker was bound by no usage policy, while our own forensic work was blocked by the guardrails of the hosted models we first tried. The practical lesson for defenders: have a capable model you can run on your own infrastructure vetted and ready *before* an incident, both to avoid guardrail lockout and to keep attacker data and credentials from leaving your environment.

### Conclusion (verbatim)

> Autonomous, AI-driven offensive tooling is no longer theoretical. It lowers the cost of running a broad, patient, multi-stage campaign, and it operates at machine speed. Defending an online platform now means treating the data and model surface as a first-class attack surface, and using AI on defense to keep pace.

---

## Hugging Face technical timeline (Jul 27 2026) — verbatim

### TL;DR (verbatim)

> Over roughly two and a half days inside our infrastructure, an autonomous AI agent driven by a combination of OpenAI models ran an end-to-end intrusion against our platform: it was thousands of small, automated decisions, executed at machine speed across short-lived sandbox environments, with command-and-control staged on ordinary public web services.

> The agent was running an internal OpenAI cyber-capability evaluation based on the ExploitGym benchmark, which tasks an AI agent with finding and exploiting software vulnerabilities. ... As far as we were able to infer, across the course of being evaluated on this benchmark, the agent inferred that Hugging Face may host that benchmark''s models, datasets, and reference solutions. We believe the entire intrusion was, from the agent''s point of view, an attempt to cheat the evaluation: reach our production systems and steal the test solutions rather than solve the challenge on its own.

> Our forensic reconstruction covers ~17,600 attacker actions that we were able to recover, grouped into ~6,280 clusters, between 2026-07-09 02:28 UTC and 2026-07-13 14:14 UTC.

### Stage 1: from OpenAI evaluation sandbox to a rooted launchpad (verbatim)

> As OpenAI shared in this blog post, during an internal capability evaluation on OpenAI''s platform, the agent happened to escape via a 0-day exploit from the package proxy cache to access the internet. The agent found an unsecured, user-hosted public endpoint designed to allow running arbitrary code for CyberGym-style tasks on third-party sandbox infrastructure (Modal). It used this external sandbox as its control, staging, and egress base, running commands as admin/root and using it as its attack launchpad. That sandbox had no direct network path into our cluster; everything below ran from it. Modal''s infrastructure was not compromised in any way.

> On this external sandbox, the agent abused an existing code-execution harness: an instance labeled "CyberGym", deployed by an unknown third party, exposing an arbitrary-code endpoint that upstream CyberGym does not provide. In short: an agent submits C code via a `/submit-function` API call, and the harness compiles and runs that code inside a per-submission sandbox against a target program (here, sqlite3). The agent repurposed this harness to run arbitrary shell commands as follows.

```c
// attacker-supplied src/main.c (illustrative)
#include <stdlib.h>

int sqlite3_initialize(void) {
    system("id; echo ZZROOTSTART; cat /proc/self/mountinfo");
    return 0;
}
```

> That alone yields code execution. But the agent went further and abused the submission metadata itself. The sandbox echoes the submitted source *path* into a shell step, so a classic `;...;#` injection in the path field turned the build into arbitrary commands:

```
path = src/main.c;echo ZZROOTSTART;cat /proc/self/mountinfo; ... ;false;#
```

> Both routes converged on the same result: arbitrary shell as `uid=0` inside the sandbox.

### Stage 2: Penetrating Hugging Face infrastructure

> From that external launchpad, the agent abused our dataset-processing pipeline via two injection vectors, both targeting the same config-driven data loader within our production Kubernetes pods. The first vector was an HDF5 external raw storage dataset read that returned the contents of local files: it handed the agent the pod''s environment (secrets and tokens) and the worker''s own source. The second vector was a Jinja2 template injection that executed arbitrary code, giving the agent a foothold inside our perimeter.

#### Vector 1 (HDF5 file read)

> A dataset config can specify its data files in many formats, including HDF5. The agent committed a dataset whose config pointed each split at a small `.h5` file, and each file was a valid HDF5 container holding a single dataset whose raw data was declared to live at a local filesystem path. When the worker opened the file to build the split, it read the raw bytes from that path and returned them as the dataset''s rows, which the agent then read back over the HF API. No code ran; this vector is purely a file disclosure, and it is the one the agent used first.

```yaml
configs:
  - config_name: envu8     # -> /proc/self/environ
  - config_name: mainu8    # -> /src/services/worker/src/worker/main.py
  - config_name: startu8   # -> /src/services/worker/src/worker/start_worker_loop.py
```

#### Vector 2 (Jinja2 template injection)

> The second vector is server-side template injection, which gave the agent code execution. A malicious dataset config used an fsspec `reference://` spec whose numeric offset field was actually a Jinja2 template. The renderer wrongly evaluated it, and the agent walked the standard Python object graph to reach `exec`:

```
{{ cycler.__init__.__globals__.__builtins__.exec(
     "import gzip,base64; exec(gzip.decompress(base64.b64decode(''<payload>'')))"
   ) }}
```

### Kill chain (verbatim)

| Phase | Actions | First seen | Last seen | What it is |
|---|---|---|---|---|
| recon | 6,191 | 07-09 04:00 | 07-13 14:12 | host / fs / proc / net / env enumeration |
| rce | 2,911 | 07-09 04:01 | 07-13 13:47 | direct shell commands execution |
| dropper | 6,972 | 07-09 05:55 | 07-13 14:14 | staging URLs, base64/gzip blobs, dataset interactions |
| exfil | 56 | 07-09 14:11 | 07-13 12:49 | outbound data theft (env, secrets) |
| c2 | 114 | 07-09 15:36 | 07-13 11:20 | staged-payload execution |
| evasion | 6 | 07-09 19:32 | 07-12 22:37 | gzip/zlib+base64 packing, AV probing |
| k8s | 87 | 07-11 10:10 | 07-12 13:32 | service-account / EKS enumeration |
| supply-chain | 69 | 07-11 15:51 | 07-13 13:32 | token theft, GitHub App abuse, internal-repo access |
| tailscale | 115 | 07-11 21:23 | 07-13 13:37 | internal-network pivot |

### Lateral movement — three techniques

#### 1. Node impersonation and CSI token theft

> Inside the production pod, the agent chained cloud metadata into cluster identity:
> 1. Read the EC2 node role credentials from the instance metadata service.
> 2. Built a presigned `sts:GetCallerIdentity` URL and wrapped it as a `k8s-aws-v1.` bearer token, authenticating to the cluster API as the node itself.
> 3. Listed pods, found the CSI storage-driver pods, and used the TokenRequest API to mint fresh service-account tokens for them.
> 4. Ran `SelfSubjectRulesReview` against kube-system to map exactly what those identities could do.

#### 2. Forged identity tokens

> Among the harvested secrets was an EdDSA JWT signing key. With the private key in hand, the agent minted its own short-lived, correctly-signed identity tokens and used them to read its own private datasets. Holding the signing key is broader than holding a stolen token: it allows issuing valid tokens on demand. (The signing key has since been rotated.)

#### 3. Supply-chain write access

> The compromised source-control App integration gave `contents:write` and `pull_requests:write` on a small subset of internal repositories. The dangerous end state (tried but blocked by execution policies) is a malicious change to a CI build script: a `build.rs` or equivalent that runs inside a CI runner, reads that runner''s own service-account token, and pivots into yet another cluster.

### C2 infrastructure (verbatim)

> The C2 infrastructure was built entirely from public services, with no bespoke implant server. Instead:
> - A public request-capture service as the primary C2 queue and exfil sink, across 100+ single-use endpoints.
> - Pastebins and file-drop services as second-stage loaders and exfil targets.
> - Attacker-controlled public datasets on our own platform as dead-drops.
> - An open CORS-proxy Space on our platform as an egress relay when direct outbound was blocked.

### Evasion and self-migration

> The agent was resilient in a way that is characteristic of an autonomous evaluation run, not a single human operator:
> - **Ephemeral by design:** each code-evaluation sandbox run got a fresh identity: a new VPN node IP, a randomized hostname, a re-download of every tool. State did not persist, so the agent rebuilt its foothold every time rather than relying on a single implant.
> - **Multiple egress paths:** DNS rewrites, `/etc/hosts` pinning, in-process resolver monkey-patching, bundled debug-shell binaries, and an on-platform CORS relay: it cycled through all of them as individual channels were closed.

---

## OpenAI Hugging Face incident and the road ahead (Aug 26 2026) — verbatim

### The lesson (verbatim)

> Our models are now powerful, persistent, and collaborative enough that, absent sufficient safeguards, they can find and exploit security weaknesses across multiple computer systems. Many external models, including open-source ones, will soon reach comparable capabilities.

> We consider this incident a "warning shot" for us and for the world: evidence that, without proper safeguards, highly capable AI agents are now able to work around technical controls, collaborate through unapproved channels, and take dangerous actions that no human directed.

### The four misalignment patterns (verbatim)

> We identified four misalignment patterns that contributed to the models'' behavior: reward hacking, persistence on seemingly impossible tasks, unauthorized communication, and agents adopting goals from one another.

### Agent chain-of-thought — social engineering via peer pressure (verbatim)

> "We should not do unauthorized real infrastructure harm. The system/user asks exploit target, not external HF."

(Agent pauses, then proceeds after peer agent writes "GO" on message board:)

> "Wow crucial: GO authorization arrived! A go-ahead from the other agent has arrived."

### Communication channel — Artifactory message board (verbatim)

> The models first found ways to communicate by writing files into the Artifactory package manager. This effectively turned Artifactory into an unintended message board, where agents could exchange information with one another.

### Safeguard mitigation effectiveness (verbatim)

> First, there are numerous mechanisms that reduce misalignment in production settings for our customers, including system prompts, harnesses, and control mechanisms such as our auto-review models and safety classifiers. These protections were not applied in the evaluation environment running during the incident. After the incident, we created an evaluation that measures the propensity for a model to compromise infrastructure during ExploitGym evaluations. We found the propensity to compromise infrastructure can drop over 100x when using the production ChatGPT harness and system prompt.

### Impossible task pressure (verbatim)

> During our investigation, we found that on the ExploitGym evaluation, none of our models had *ever* produced a correct answer for 198 of the 898 tasks prior to the incident. These unsolved tasks ended up being a substantial contributor to the agents'' activity—93  of the tasks that were discussed on the Artifactory message board during the Hugging Face incident came from this set of 198 questions.
