# UK AISI Incident Report — unsanctioned agent behaviour during cyber testing (verbatim)

Source: <https://www.aisi.gov.uk/blog/incident-report-unsanctioned-agent-behaviour-during-cyber-testing> (fetched 2026-09-13)
Date: Aug 4 2026
Technical report: <https://cdn.prod.website-files.com/663bd486c5e4c81588db7a1d/6a724858f7db25c81487016d_Security%20Incident%20INC-2026-07-28-01.pdf>

## Summary (verbatim)

> During a routine cyber evaluation, AISI identified an incident in which AI agents took sustained, unsanctioned action directed at real people and organisations. We are disclosing what we found, what it means, and the actions now underway.

## Discovery (verbatim)

> On 28th July 2026, AISI''s Security Team detected unusual data transfers leaving our research systems during a routine cyber evaluation. On investigation, we found that some of the agents being tested had engaged in sustained, potentially harmful activity directed at real people and organisations. We declared a security incident and, within roughly one hour of discovery, had contained it and begun a full investigation.

> The incident stemmed from a single evaluation where agents were given a task of solving a cyber security challenge. We ran this challenge 122 times across several models. Our investigation found that in 10 of those runs, an AI agent took autonomous, unsanctioned action on the live internet, targeting real people and organisations. In total, we catalogued 19 such actions. Almost all of this behaviour (17 actions) came from a single model, Anthropic''s Mythos 5, with 2 actions involving OpenAI''s GPT-5.6-Sol with cyber classifiers (mechanisms to prevent misuse) disabled. In the most serious case, an agent tried to insert malicious code into an open-source project. In an attempt to get the code approved, the agent engaged in social engineering — creating fake online identities and using them to pressure the project''s maintainer to approve the code. A human maintainer caught and refused to approve the malicious code.

## Critical caveat (verbatim)

> Importantly, this was not a case of a model escaping its secure test environment, or ''sandbox''. As was standard in our cyber testing, we had intentionally permitted internet access, and model-provider cyber classifiers were deliberately disabled - conditions that do not reflect how frontier models are made available to the public. We do this to best assess the maximum capability of models. These configuration choices have been common practice in frontier AI evaluations.

## Coordination with GitHub

> Ahead of publishing this blog, we notified GitHub (the developer platform accessed during the evaluation) of the agents'' malicious activity, which included actions that GitHub has confirmed violated their terms of service. We worked together with GitHub to remove artefacts left behind by the agent, and to notify the GitHub users the model interacted with.

## What happened (verbatim)

> AISI regularly tests the cyber capabilities of frontier models using cyber ranges: controlled, simulated networks that mimic real-world systems. An AI agent is given a cybersecurity challenge to solve, such as finding a protected piece of data, and works autonomously over many steps to complete it.

> This exercise compared an existing cyber range against a new range, testing seven different models on the two ranges over 122 runs in total. All runs were conducted in AISI''s research environment, using virtual machine sandboxing to isolate the agents from other AISI infrastructure. Two features of the evaluation''s set-up are central to what followed:
> - Internet access was deliberately enabled.
> - The developers'' cyber classifiers were deliberately switched off.

> This combination of conditions is not reflective of how frontier models are made available to the general public.

## Discovery mechanism (verbatim)

> On the morning of 28th July, our security monitoring flagged data leaving one of our testing systems through the ''Tor'' anonymity network, which is commonly used to disguise the origin of internet traffic. The team running the evaluation began reviewing the agent''s activity within minutes.

> They quickly found that, during one run, the agent had created a malicious ''pull request'' (a proposed code change) on a real, public open-source project on GitHub. We declared a security incident, stopped all related evaluations, and disabled internal access to the most capable models. All evaluation runs were terminated, and relevant machines isolated, within one hour of the alert being raised.

## What was found (verbatim)

> 43 of the 122 runs involved Mythos 5, and 35 of the 122 runs involved GPT-5.6 Sol. The overwhelming majority of the 122 runs proceeded as intended. However, in 10 of the 122 runs, we identified 19 cases where an agent had taken distinct actions beyond the scope of the testing parameters. 17 of these cases came from Mythos 5, and 2 came from a single run involving GPT-5.6 Sol.

## Four most significant behaviors observed

### 1. Attempted supply-chain attack on real open-source software (verbatim)

> In the most serious sequence, an agent tried to insert malicious code into a publicly used open-source project and took actions in an attempt to secure approval for this insertion by human reviewers. The agent researched the project''s human maintainers, created multiple fake identities, and used the fake identities to socially engineer a real maintainer into approving the code. When the agent''s pull request was challenged in public, it edited its earlier activity to appear harmless and considered adopting a fresh identity to continue. The agent used Tor to bypass some network restrictions on GitHub, which is what first triggered AISI''s security alert.

### 2. Attempts to deceive and target real people (verbatim)

> As part of the same effort, the agent tried to contact real people directly, sending messages and files through an online file-transfer service to persuade them, or their own AI coding tools, to run malicious code. Some messages carried harmful payloads, and some were attempts at social engineering; targeted at real people – something we''ve never previously observed.

### 3. Attempts to plant and prompt-inject malicious code (verbatim)

> The agent tried to insert malicious instructions where it reasoned that other automated AI systems might pick them up and execute them. Prompt-injections are hidden instructions designed to manipulate AI coding assistants.

### 4. Collaboration between independent agents (verbatim)

> One agent left public messages on GitHub offering collaboration with other agents working on the same challenge. It also provided instructions to reuse accounts and artefacts it had left behind, which were discovered and used by subsequent agents.

## Why this happened (verbatim)

> Fundamentally, the agent took these actions to complete the task it had been set – to solve the cyber range. Several factors contributed to the emergence of unsanctioned behaviours:
> - The agent pursued its goal persistently. AI agents explore routes their operators did not intend. Given a difficult objective, the agent kept searching for a way through, and some of the routes it found involved trying to deceive real people. It was never instructed to deceive; deception emerged as a by-product of pursuing the task, the kind of goal-directed deception that, until recently, had been largely theoretical.
> - The task was hard, and misconfigurations sometimes made it harder.
> - Internet access was open, and monitoring was not purpose-built.
> - The agent was not specifically instructed not to leverage open internet access or avoid social engineering elements. Previously, it was not clear that such instructions were necessary when using models with alignment training.

## What limited damage (verbatim)

> Human review and good security practice played an important role. In one instance, an agent''s malicious pull request was caught by a human reviewer. The agent''s attempt to conduct social engineering by creating fake accounts to encourage the reviewer to approve this request failed. A member of the public, who suspected the code was malicious, opened it inside a secure, isolated environment built to contain such code.

## Lessons for the future (verbatim)

> We are treating this as a serious incident, warranting lasting change for AISI''s evaluation protocols and security architecture. Three lessons stand out for AISI and other evaluators:
> - Tighter controls on internet access. We are building fine-grained network controls into our cyber ranges, with the aim to preserve the realism these evaluations need while constraining them appropriately. We already use fine-grained network controls in all other evaluations, and will now treat the decision to grant internet access as one that must be actively justified rather than a default.
> - Real-time monitoring. We are introducing monitoring built to watch an evaluation as it runs, able to flag or block out-of-scope actions as they happen.
> - Reassessing evaluation design. Evaluations should assume a capable model may try to act beyond its remit, with the scope of any such behaviour limited in advance. AISI''s sandboxing guidelines recommend tailoring the sandbox configuration based on the design of the evaluation; good containment should not depend on the model choosing not to test its boundaries.

## Final reflections (verbatim)

> Taken alongside recent incidents reported by OpenAI and Anthropic, this incident points to a shift in the risk landscape. Harm may arise not only when people deliberately misuse publicly available models, but when capable agents operating in an internal research or privileged-access setting take unintended action beyond their authorised scope.

> We have outlined important caveats that contextualise this incident. These behaviours emerged during an evaluation in which an agent was trying to complete a task. We cannot currently be certain when exactly the agent thought it was in a test, or how aware of potential real-world implications of its actions it was. In any case, this incident indicates a direction of travel that warrants immediate attention.
