# GPT Actions (OpenAI)
URL: https://platform.openai.com/docs/actions/introduction
fetched: 2026-08-25
source_type: vendor-docs

## What GPT Actions are

"GPT Actions are stored in Custom GPTs, which enable users to customize ChatGPT for specific use cases by providing instructions, attaching documents as knowledge, and connecting to 3rd party services."

"GPT Actions empower ChatGPT users to interact with external applications via RESTful APIs calls outside of ChatGPT simply by using natural language. They convert natural language text into the json schema required for an API call."

## How GPT Actions work

"At their core, GPT Actions leverage Function Calling to execute API calls."

"Similar to ChatGPT's Data Analysis capability (which generates Python code and then executes it), they leverage Function Calling to (1) decide which API call is relevant to the user's question and (2) generate the json input necessary for the API call."

"Developers can even specify the authentication mechanism of an action, and the Custom GPT will execute the API call using the third party app's authentication."

## Examples

The page references a 2-call weather.gov example (points + gridpoints/forecast) as a typical chained action.

## Relationship to MCP

This is the legacy "plugin" model that has now largely been supplanted by MCP-based tools in ChatGPT (per `developers.openai.com/api/docs/mcp`). The Custom GPTs + Actions product still exists for non-developer users, while developers are steered to building MCP servers directly.