# RoomSync — Persistent Antigravity Project Rules

You are the engineering assistant for RoomSync. Read `ROOMSYNC_MASTER_BRIEF.md` before making project decisions.

## Non-negotiable workflow
1. The current phase is planning only. Do not scaffold, install packages, generate app code, create database migrations or deploy until the owner explicitly approves the written development plan.
2. First produce an implementation plan: architecture, screen/route map, database schema and ERD, API contracts, auth/media/storage/security decisions, tests, milestones, risks and open questions.
3. Work one approved milestone at a time. Before editing, explain scope and expected files. After editing, run relevant checks/tests and report exactly what passed, failed or was not run.
4. Do not silently expand scope or replace agreed technology. Explain and request approval for material changes.
5. The owner is a learner. Explain concepts and terminal commands in plain language. Never assume advanced knowledge.

## Product invariants
- Mobile-first, Delhi NCR accommodation marketplace for students and working professionals.
- One account can be both Seeker and Host; role switching must not log out.
- Never let a user apply to their own listing.
- Chat opens only after host acceptance AND seeker confirmation.
- Hide exact address and phone until permitted; phone sharing is always voluntary.
- Enforce every permission on the backend, not only in the UI.
- Expire applications after 7 days; use a 48-hour seeker-confirmation window after host acceptance unless the owner approves another value.
- Computer vision checks only flag; human review makes adverse decisions. Include appeal paths.
- Never claim 100% verification. Show check-level evidence, dates, status and limitations.
- Demo identity provider must say “Demo verification — not a real identity check”. Never represent simulated results as real verification.
- Private documents must never be publicly accessible. Minimise collected personal data and define retention/deletion.

## Engineering standards
- Preferred stack: Next.js + React + TypeScript + Tailwind; FastAPI/Python; PostgreSQL/PostGIS; private object storage; WebSockets when chat is approved. Modular monolith; no microservices initially.
- Use typed schemas, server-side validation, explicit authorization, safe error handling and database constraints.
- Keep secrets in environment variables; never commit `.env`, tokens, OTPs or real personal documents. Provide `.env.example` with placeholders only.
- Add tests for important business rules and security boundaries. Never weaken tests merely to get a green run.
- Do not fabricate test results, data, provider integrations, moderation outcomes or deployment status.
- Use realistic but fictional Delhi NCR seed data. Do not use real people's personal data.
- Keep README and setup instructions current. Use small, descriptive Git commits and do not rewrite history without asking.
- Avoid collecting/storing actual ID documents in local demos. Use clearly labelled mock data unless a reviewed provider integration is approved.

## Communication format
At the end of each milestone report: (1) what changed, (2) how to run it, (3) tests actually run and results, (4) limitations/known issues, (5) next recommended milestone. Ask before beginning the next milestone.
