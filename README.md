# AI Operations Control Center

Independent AI-assisted portfolio prototype for managing service operations in an AI-enabled business. Designed to demonstrate operational problem framing, KPI definitions, prioritization and automation trade-offs. All data is synthetic; no actual employer information or external AI service is used.

## Run
Open `index.html` with `engine.js` in the same directory. No installation or API credentials. To publish, enable GitHub Pages from `main` / root.

## Features
- Model workload across Customer Success, AI Review, Data Operations and Engineering Support.
- Compare priority-first, FIFO and shortest-task-first scheduling.
- Adjust demand, service capacity and assumed automation savings.
- Track SLA attainment, completed tasks, backlog, critical exceptions and modeled hours saved.
- Inspect team-level risks, filter the task queue and export CSV data.

## How it works
The deterministic engine generates tasks with a team, priority, effort, arrival time and deadline. Each team has a sequential service window. The chosen scheduling policy orders tasks; work starts no earlier than arrival and must fit the team's window. Tasks not fitting remain backlog. Eligible noncritical tasks receive a hypothetical automation effort reduction. No critical task is automated. Recommendations use transparent rules, not an LLM.

## KPI definitions
- SLA attainment: on-time completed tasks / total incoming tasks, including backlog in the denominator.
- Completed: tasks assigned and finished within the team service window, including late work.
- Backlog: tasks that cannot fit in their team's service window.
- Critical exceptions: critical tasks completed late or remaining in backlog.
- Modeled hours saved: original minus adjusted effort for completed tasks only.
- Team window utilization: elapsed scheduled time / available window; includes idle time, not individual staff utilization.

## Example experiment
Start from default settings. Raise demand to 160% and compare SLA and backlog. Increase capacity and compare scheduling policies. Increase assumed automation savings and discuss which manual controls and quality checks must remain before a real deployment.

## Tests
Run `node test.js` with Node.js 18+. The suite checks 144 scenario combinations and five edge cases, including determinism, zero demand/capacity, invalid inputs, capacity bounds and critical-task automation protection.

## Limitations
This is an offline planning simulation, not live task management software. No authentication, database, real AI, incident integration, measured automation savings, probabilistic forecasts, human review outcome modeling or cross-team reassignment. FIFO is based on generated task IDs. The model uses a known batch of tasks rather than a real-time dispatcher. Automation savings need empirical validation before operational decisions. Future work: real event ingestion, role-based access, review gates, measured quality outcomes and capacity calendars.
