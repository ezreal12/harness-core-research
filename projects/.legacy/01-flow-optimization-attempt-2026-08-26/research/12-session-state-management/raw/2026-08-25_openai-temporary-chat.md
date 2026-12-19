# Temporary Chat FAQ (OpenAI Help Center)

- URL: https://help.openai.com/en/articles/8914046-temporary-chat-faq
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025-2026 (updated ~10 days before fetch)
- license: unknown (OpenAI)
- axis: 12 — session-state-management

## Key passages for axis 12

### Temporary Chat = memory-disabled branch of a session
> "With Temporary Chat, ChatGPT won't access or create memories for personalization. ChatGPT Temporary Chat may still use information from prior conversations for limited safety and security purposes. It will still follow your custom instructions if they're enabled."

### Bypass semantics (resume-from-temp behavior)
> "Temporary Chats won't appear in your history, and ChatGPT won't remember anything you talk about. For safety purposes we may still keep a copy for up to 30 days."
> "Temporary Chats won't be used to improve our models."

### Scope
> "You can have temporary chats with GPTs. If the GPT has actions, data sent to third parties through those actions is subject to the recipient's privacy policy."

### Enterprise API
> "Temporary Chats are available by accessing the Compliance API. Temporary chats will be available in the Compliance API for 30 days regardless if a custom retention period is defined."
