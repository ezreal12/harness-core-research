# Memory FAQ (OpenAI Help Center)

- URL: https://help.openai.com/en/articles/8590148-memory-faq
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025-2026 (updated ~10 days before fetch)
- license: unknown (OpenAI)
- axis: 12 — session-state-management

## Key passages for axis 12

### Memory summary (synthesis) vs individual memories
> "You can see the information that ChatGPT remembers in the memory summary. While the memory summary should capture the most important details, it will not include everything that ChatGPT remembers based on your chats. If you want to know if ChatGPT has remembered something, just ask in chat.
>
> The memory summary is automatically updated with new context as you chat with ChatGPT."

### Sources = lineage of memory
> "You can see what sources were used to personalize a response such as custom instructions, past chats, files, and memories by tapping the book icon below the response. Tapping on a memory in sources will open an explanation on why that memory was used to personalize a response.
>
> Sources are designed to make memory easier to understand and control, though they may not show every factor or source that shaped a response. Memory sources are not included in chats you share."

### "Improved memory" replaces "saved memories"
> "The previous saved memories system often became stale and relied on users to manually manage updates. Memories could also contradict one another, such as 'I'm training for a marathon' and 'I sprained my ankle,' which made personalization less accurate.
>
> The new memory system updates memories automatically with ChatGPT keeping track of the details it determines are most important so it can continue building on the context you've already shared."

### Memory summary doesn't capture every detail
> "The memory summary gives you a high-level view of that synthesis to help you review and manage what ChatGPT remembers. Some details may not appear in the summary, including when ChatGPT determines they are less relevant or not appropriate to show in this view."

### Re-enabling memory re-creates memories from old chats
> "If you turn memory back on later, ChatGPT may create new memories from chats that remain in your chat history, including older chats."

### Deleting chat ≠ deleting memory
> "To fully delete something ChatGPT may know about you, you'll need to delete every source where it appears, including past chats, archived chats, files, the memory summary, and disconnect any connected apps that may contain that information."

### Memory retention
> "We may retain a log of deleted Saved Memories for up to 30 days for safety and debugging purposes.
> Saved memories can show up in past conversations. ... You can delete that memory anytime, but it won't remove mentions from past chats. To clear that, you will need to delete the specific chat where it was shared."

### Custom instructions vs memory
> "[Custom Instructions] continue to allow you to provide ChatGPT with direct guidance on what you'd like it to know about you and how you'd like it to respond. For explicit information or instructions, you can add it to your Custom Instructions. For information shared via conversations, ChatGPT can remember relevant details for you."
