# Memory and new controls for ChatGPT (OpenAI blog)

- URL: https://openai.com/index/memory-and-new-controls-for-chatgpt/
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2024-02-13 (original); updates 2024-09-05, 2025-04-10, 2025-06-03
- license: unknown (OpenAI blog)
- axis: 12 — session-state-management

## Key passages for axis 12

### Memory as cross-session state (original announcement, Feb 2024)
> "We're testing memory with ChatGPT. Remembering things you discuss across all chats saves you from having to repeat information and makes future conversations more helpful.
>
> You're in control of ChatGPT's memory. You can explicitly tell it to remember something, ask it what it remembers, and tell it to forget conversationally or through settings. You can also turn it off entirely."

### Memory triggers (explicit ask + opportunistic extraction)
> "As you chat with ChatGPT, you can ask it to remember something specific or let it pick up details itself. ChatGPT's memory will get better the more you use it and you'll start to notice the improvements over time."

### Apr 10, 2025 update: memory now references past conversations
> "April 10, 2025 update: Memory in ChatGPT is now more comprehensive. In addition to the saved memories that were there before, it now references all your past conversations to deliver responses that feel more relevant and tailored to you. This means memory now works in two ways: 'saved memories' you've asked it to remember and 'chat history', which are insights ChatGPT gathers from past chats to improve future ones."

### June 3, 2025 update: rollout expansion
> "June 3, 2025 update: Memory improvements are starting to roll out for free users. In addition to the saved memories that were there before, ChatGPT now references your recent conversations to provide more personalized responses.
>
> Free users have a lightweight version of memory improvements that provides short term continuity across conversations. Memory for Plus and Pro users provides a longer term understanding of the user."

### Memory deletion semantics
> "ChatGPT's memories evolve with your interactions and aren't linked to specific conversations. Deleting a chat doesn't erase its memories; you must delete the memory itself."

### Temporary Chat = memory-bypass mode (resumable session opt-out)
> "If you'd like to have a conversation without using memory, use temporary chat. Temporary chats won't appear in history, won't use memory, and won't be used to train our models."

### Branching: GPTs have their OWN memories (per-GPT memory = scope)
> "GPTs will have their own distinct memory. Builders will have the option to enable memory for their GPTs. Like your chats, memories are not shared with builders. To interact with a memory-enabled GPT, you will also need to have memory on.
>
> Each GPT has its own memory, so you might need to repeat details you've previously shared with ChatGPT."

### Enterprise control
> "Enterprise account owners can turn off memory for their organization at any time."
> "Memories and any other information on your workspace are excluded from training our models."
