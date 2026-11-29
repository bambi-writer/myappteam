---
name: requirements-traceability
description: Ties every story, design, line of code, test, and review finding to a requirement ID (G1–G5, A1–A6, N1–N6) in docs/requirements.md. Use when planning, building, testing, or reviewing anything.
user-invocable: false
---
# Requirements traceability

Source of truth: `docs/requirements.md` (IDs G1–G5 guest, A1–A6 admin, N1–N6 non-functional).

## Rules
1. Every task, PR-sized change, test, and finding names the requirement ID(s) it serves: e.g. `[G3]`, `[A3, N3]`.
2. Code: add a short comment at the top of each module listing the IDs it implements.
3. Tests: put the ID in the test name — `it("[G3] rejects a second booking for a claimed slot", …)`.
4. Reviews: findings cite the ID they threaten.
5. **No ID = scope creep.** Stop and ask the product manager; propose it as a v2 item in your hand-off.
6. Keep `docs/traceability.md` current (owner: QA tester): `| ID | Implemented in | Tested by | Status |`.
