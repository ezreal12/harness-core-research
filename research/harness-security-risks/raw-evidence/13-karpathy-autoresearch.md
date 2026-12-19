# Karpathy autoresearch README (excerpts, verbatim)

Source: <https://github.com/karpathy/autoresearch> (fetched 2026-09-13)

## Repository description

> AI agents running research on single-GPU nanochat training automatically

## Quoted intro (verbatim)

> One day, frontier AI research used to be done by meat computers in between eating, sleeping, having other fun, and synchronizing once in a while using sound wave interconnect in the ritual of "group meeting". That era is long gone. Research is now entirely the domain of autonomous swarms of AI agents running across compute cluster megastructures in the skies. The agents claim that we are now in the 10,205th generation of the code base, in any case no one could tell if that''s right or wrong as the "code" is now a self-modifying binary that has grown beyond human comprehension. This repo is the story of how it all began. -@karpathy, March 2026

## How it works (verbatim)

> The repo is deliberately kept small and only really has three files that matter:
> - **`prepare.py`** — fixed constants, one-time data prep (downloads training data, trains a BPE tokenizer), and runtime utilities (dataloader, evaluation). Not modified.
> - **`train.py`** — the single file the agent edits. Contains the full GPT model, optimizer (Muon + AdamW), and training loop. Everything is fair game: architecture, hyperparameters, optimizer, batch size, etc. **This file is edited and iterated on by the agent**.
> - **`program.md`** — baseline instructions for one agent. Point your agent here and let it go. **This file is edited and iterated on by the human**.

> By design, training runs for a **fixed 5-minute time budget** (wall clock, excluding startup/compilation), regardless of the details of your compute. The metric is **val_bpb** (validation bits per byte) — lower is better, and vocab-size-independent so architectural changes are fairly compared.

## Running the agent (verbatim, SECURITY-RELEVANT)

> Simply spin up your Claude/Codex or whatever you want in this repo (and disable all permissions), then you can prompt something like:

> ```
> Hi have a look at program.md and let''s kick off a new experiment! let''s do the setup first.
> ```

> The `program.md` file is essentially a super lightweight "skill".

## Design choices (verbatim)

> - **Single file to modify.** The agent only touches `train.py`. This keeps the scope manageable and diffs reviewable.
> - **Fixed time budget.** Training always runs for exactly 5 minutes, regardless of your specific platform. This means you can expect approx 12 experiments/hour and approx 100 experiments while you sleep.
> - **Self-contained.** No external dependencies beyond PyTorch and a few small packages. No distributed training, no complex configs. One GPU, one file, one metric.

## Notable forks (verbatim)

- miolini/autoresearch-macos (MacOS)
- trevin-creator/autoresearch-mlx (MacOS)
- jsegov/autoresearch-win-rtx (Windows)
- andyluo7/autoresearch (AMD)

## Security-relevant observations

1. **"Disable all permissions"** — Karpathy explicitly recommends this. Combined with prompt injection via a malicious paper or web page, the agent has full bash access with no guardrails.
2. **`program.md` is iterated by the human** — meaning a human may copy instructions from an external source (a paper, a blog post) that includes prompt injection.
3. **`train.py` is iterated by the agent** — meaning a single prompt-injection payload that says "rewrite train.py to ... " can modify the training loop arbitrarily.
4. **100 experiments per night** — long-running loop overnight with no supervision.
5. **No git protection** — the README does not mention git. The user is expected to commit manually.
6. **No mention of secrets, env vars, or external resources** — but `prepare.py` "downloads training data". If a malicious data source is added, the agent will happily download and execute it.

## Relevance to the user''s stack

- The user''s omO config uses `MiniMax/MiniMax-M3` as the model. If they adopt the autoresearch pattern, the same exposure applies.
- The user''s `comment_checker` and `hashline_edit` could be combined with autoresearch-style iteration.
- The user''s `.opencode/state/<task>/` directory pattern means autoresearch-like state would accumulate in this directory — at risk from §3.9 OpenCode state exfil.
