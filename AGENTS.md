<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->


## Spec-Driven Development (SDD) Rules

This repository follows **Spec-Driven Development (SDD)**. Every future session MUST obey these rules:

1. **Constitution First:** Read `specs/000-constitution.md` before writing or modifying code.
2. **No Code Without an Approved Spec:** Do not implement any feature, route, or component unless a corresponding `specs/<NNN>-<name>/spec.md` exists and has been approved by the user.
3. **Spec → Plan → Tasks → Implement → Verify:**
   - `spec.md`: WHAT and WHY (sources, user stories, Given/When/Then acceptance criteria, all UI states: loading, empty, error, permission-denied).
   - `plan.md`: HOW (routes, component tree, Zod schemas, API endpoints, MSW handlers, URL state).
   - `tasks.md`: Numbered checklist of small, verifiable implementation tasks.
4. **Definition of Done:** A spec is only `Done` when `npx tsc --noEmit`, `npm run lint`, and `npm run build` pass, acceptance criteria are verified, and `src/lib/api/endpoints.md` is updated.
5. **Change Control:** If requirements change, update the `spec.md` first, then update `plan.md`, `tasks.md`, and code.
