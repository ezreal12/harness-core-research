---
url: https://docs.crewai.com/concepts/tasks
title: CrewAI — Tasks: Detailed guide on managing and creating tasks within the CrewAI framework
fetched_at: 2026-08-31
source_type: docs
relevance: parallel-scheduling
authors: ["CrewAI"]
year: 2026
venue: CrewAI Docs (crewai.com)
---

# Tasks

A `Task` in the CrewAI framework is a specific assignment completed by an `Agent`. Tasks provide all necessary details for execution (description, agent responsible, required tools, etc.), facilitating a wide range of action complexities.

Tasks can be **collaborative**, requiring multiple agents to work together. This is managed through the task properties and orchestrated by the Crew's process.

## Enterprise enhancement: Visual Task Builder

CrewAI AMP includes a Visual Task Builder in Crew Studio that simplifies complex task creation and chaining. Drag-and-drop task creation, visual task dependencies and flow, real-time testing and validation.

## Task execution flow

Tasks can be executed in two ways:

- **Sequential**: Tasks are executed in the order they are defined
- **Hierarchical**: Tasks are assigned to agents based on their roles and expertise

```python
crew = Crew(
    agents=[agent1, agent2],
    tasks=[task1, task2],
    process=Process.sequential  # or Process.hierarchical
)
```

## Task attributes

| Attribute                              | Parameters              | Type                        | Description                                                                                                     |
| :------------------------------------- | :---------------------- | :-------------------------- | :-------------------------------------------------------------------------------------------------------------- |
| **Description**                        | `description`           | `str`                       | A clear, concise statement of what the task entails.                                                            |
| **Expected Output**                    | `expected_output`       | `str`                       | A detailed description of what the task's completion looks like.                                                |
| **Name** *(optional)*                  | `name`                  | `Optional[str]`             | A name identifier for the task.                                                                                 |
| **Agent** *(optional)*                 | `agent`                 | `Optional[BaseAgent]`       | The agent responsible for executing the task.                                                                   |
| **Tools** *(optional)*                 | `tools`                 | `List[BaseTool]`            | The tools/resources the agent is limited to use for this task.                                                  |
| **Context** *(optional)*               | `context`               | `Optional[List["Task"]]`    | Other tasks whose outputs will be used as context for this task.                                                |
| **Async Execution** *(optional)*       | `async_execution`       | `Optional[bool]`            | Whether the task should be executed asynchronously. Defaults to False.                                          |
| **Human Input** *(optional)*           | `human_input`           | `Optional[bool]`            | Whether the task should have a human review the final answer of the agent. Defaults to False.                   |
| **Markdown** *(optional)*              | `markdown`              | `Optional[bool]`            | Whether the task should instruct the agent to return the final answer formatted in Markdown. Defaults to False. |
| **Config** *(optional)*                | `config`                | `Optional[Dict[str, Any]]`  | Task-specific configuration parameters.                                                                         |
| **Output File** *(optional)*           | `output_file`           | `Optional[str]`             | File path for storing the task output.                                                                          |
| **Create Directory** *(optional)*      | `create_directory`      | `Optional[bool]`            | Whether to create the directory for output_file if it doesn't exist. Defaults to True.                         |
| **Output JSON** *(optional)*           | `output_json`           | `Optional[Type[BaseModel]]` | A Pydantic model to structure the JSON output.                                                                  |
| **Output Pydantic** *(optional)*       | `output_pydantic`       | `Optional[Type[BaseModel]]` | A Pydantic model for task output.                                                                               |
| **Callback** *(optional)*              | `callback`              | `Optional[Any]`             | Function/object to be executed after task completion.                                                           |
| **Guardrail** *(optional)*             | `guardrail`             | `Optional[Callable]`        | Function to validate task output before proceeding to next task.                                                |
| **Guardrails** *(optional)*            | `guardrails`            | `Optional[List[Callable]]`  | List of guardrails to validate task output before proceeding to next task.                                      |
| **Guardrail Max Retries** *(optional)* | `guardrail_max_retries` | `Optional[int]`             | Maximum number of retries when guardrail validation fails. Defaults to 3.                                       |

> Note: deprecated `max_retries` will be removed in v1.0.0. Use `guardrail_max_retries`.

## Creating tasks: JSONC, YAML, or direct code

- **JSONC Configuration (recommended)**: `crew.jsonc` with `agents` and `tasks` arrays; `context` is a list of prior task names; forward references rejected so sequential context stays explicit.
- **Classic YAML Configuration**: `config/tasks.yaml` + `@CrewBase`.
- **Direct Code Definition**: `Task(description=..., expected_output=..., agent=...)`.

## Task guardrails

Two types:

1. **Function-based guardrails**: Python functions with `(TaskOutput) -> (bool, Any)`. Examples: validate word count, JSON parse, no profanity, format output.
2. **LLM-based guardrails**: String descriptions that use the agent's LLM to validate outputs based on natural language criteria ("The blog post must be under 200 words and contain no technical jargon").

When a guardrail returns `(False, error)`: the error is sent back to the agent, the agent attempts to fix, repeats until success or `guardrail_max_retries`.

## Task dependencies and context

```python
research_task = Task(description="...", agent=researcher)
analysis_task = Task(description="...", agent=analyst, context=[research_task])
```

## Asynchronous execution

Define a task to execute asynchronously. The crew won't wait for it to complete before moving to the next task. Use `context` to make a future task wait for the async task's output.

```python
list_ideas = Task(
    description="List of 5 interesting ideas to explore for an article about AI.",
    expected_output="Bullet point list of 5 ideas for an article.",
    agent=researcher,
    async_execution=True  # will be executed asynchronously
)

list_important_history = Task(
    description="Research the history of AI and give me the 5 most important events.",
    expected_output="Bullet point list of 5 important events.",
    agent=researcher,
    async_execution=True
)

write_article = Task(
    description="...",
    expected_output="A 4 paragraph article about AI.",
    agent=writer,
    context=[list_ideas, list_important_history]  # waits for outputs of two async tasks
)
```

## Callback mechanism

```python
def callback_function(output):
    print(f"Task completed!\nTask: {output.description}\nOutput: {output.raw}")

research_task = Task(
    description='Find and summarize the latest AI news',
    expected_output='A bullet list summary of the top 5 most important news',
    agent=research_agent,
    tools=[search_tool],
    callback=callback_function
)
```

## Schedule-related details

- Process type sequential vs hierarchical is fixed at crew creation; cannot toggle per task
- `async_execution=True` triggers parallel schedule; `context=[...]` defines explicit join barrier
- Output formats include RAW (default), JSON, Pydantic
- `output_pydantic` triggers Pydantic validation on task output
- `output_file` triggers post-execution file write; `create_directory` controls directory creation policy

## Error handling and validation

- Ensures only one output type is set per task
- Prevents manual assignment of the `id` attribute

## 이 출처가 "병렬 실행과 일정 관리"와 관련된 이유

CrewAI는 다중 에이전트 워크플로우의 가장 성숙된 스케줄링 추상화 중 하나다. `async_execution=True`로 표시된 작업은 자동으로 병렬 실행되고, 다른 작업이 그것의 결과를 기다리려면 `context=[async_task_1, async_task_2]` 명시적 의존성을 선언한다 — 이는 노드 레벨의 fork/join barrier다. `guardrail` + `guardrail_max_retries`는 guardrail 실패 시 어떻게 재시도하며 출력을 다음 단계로 전할지 통제한다. `process=Process.hierarchical`는 역할 기반 동적 라우팅을 더해 scheduler agent의 의사를 반영한다. 본문은 LLM 에이전트 일정 관리의 가장 실무적인 사례를 제공한다.
