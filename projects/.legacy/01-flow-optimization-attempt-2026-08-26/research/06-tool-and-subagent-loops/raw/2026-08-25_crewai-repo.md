# Raw snapshot — CrewAI repo (crewAIInc/crewAI)

- URL: https://github.com/crewAIInc/crewAI
- Fetched: 2026-08-25
- Source type: oss-repo
- License: MIT

## Top-level description (verbatim)
"CrewAI is an open-source Python framework with high-level abstractions and low-level APIs for building production-ready multi-agent workflows. It gives developers autonomous agent collaboration through Crews and precise, event-driven control through Flows.
- CrewAI Crews: Optimize for autonomy and collaborative intelligence with role-based AI agents.
- CrewAI Flows: Build event-driven automations that combine precise workflow control, single LLM calls, and native support for Crews."

## Process model (verbatim)
"In addition to the sequential process, you can use the hierarchical process, which automatically assigns a manager to the defined crew to properly coordinate the planning and execution of tasks through delegation and validation of results."

## Tool and task passing example (verbatim)
```jsonc
{
  "name": "Latest AI Development",
  "agents": ["researcher", "reporting_analyst"],
  "tasks": [
    {"name": "research_task", "description": "Conduct thorough research about {topic}.", "agent": "researcher"},
    {"name": "reporting_task", "description": "Review the research and expand each topic into a full section for a report.", "agent": "reporting_analyst", "context": ["research_task"], "output_file": "output/report.md", "markdown": true}
  ],
  "process": "sequential",
  "inputs": {"topic": "AI Agents"}
}
```

## Flows combining Crews (verbatim — multi-step orchestration)
```python
from crewai.flow.flow import Flow, listen, start, router, or_
from crewai import Crew, Agent, Task, Process
class MarketState(BaseModel):
    sentiment: str = "neutral"
    confidence: float = 0.0

class AdvancedAnalysisFlow(Flow[MarketState]):
    @start()
    def fetch_market_data(self):
        return {"sector": "tech", "timeframe": "1W"}

    @listen(fetch_market_data)
    def analyze_with_crew(self, market_data):
        analyst = Agent(role="Senior Market Analyst", ...)
        researcher = Agent(role="Data Researcher", ...)
        analysis_crew = Crew(agents=[analyst, researcher], tasks=[...], process=Process.sequential)
        return analysis_crew.kickoff(inputs=market_data)
```

## Telemetry (verbatim)
"CrewAI uses anonymous telemetry to collect usage data ... NO data is collected concerning prompts, task descriptions, agents' backstories or goals, usage of tools, API calls, responses ... Data collected includes: ... Number of agents and tasks in a crew ... Crew Process being used ... If Tasks are being executed in parallel or sequentially ... Tools names available ..."

## Key claim for axis 06
CrewAI positions tools as attributes on the Agent (`tools=[...]` at construction). The hierarchical process uses a manager LLM agent that delegates tasks to worker agents and validates their outputs — a peer-agent loop with the manager in the system prompt of each worker. The Flow abstraction composes entire Crews as steps; crew results are returned as Python objects and then re-templated into the next crew's task `description` field via `{placeholder}` substitution — that is the explicit re-composition step.