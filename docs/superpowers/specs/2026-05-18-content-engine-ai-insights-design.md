# YOG OS Content Engine and AI Insights Design Specification

**Date:** 2026-05-18  
**Product:** YOG OS v1 — Content Engine and AI Insights foundation  
**Type:** Content workflow and manually curated insight extension

## 1. Product Goal

Add two new operational modules to YOG OS:

- **Content Engine** for managing content ideas through a simple publishing workflow
- **AI Insights** as a clean manual foundation for future AI automation

This phase should create useful workflows now without pretending that automated intelligence already exists.

## 2. Scope

Add two authenticated routes:

- `/content-engine`
- `/ai-insights`

Add two new navigation entries in the app shell.

Do not integrate any AI API in this phase.

## 3. Architecture

Use the existing YOG OS server-first architecture:

- Next.js App Router routes
- Supabase/PostgreSQL tables
- server-side queries
- server actions for mutations
- archive/no-hard-delete semantics
- shared UI primitives and current accessibility/error patterns

## 4. Module Behavior

### `/content-engine`

Supports:

- create
- view
- edit
- archive

It does **not** support hard delete.

Workflow filter states:

- `idea`
- `drafted`
- `approved`
- `posted`

### `/ai-insights`

Supports:

- create
- view
- edit
- archive

It does **not** support hard delete.

Priority filters:

- `low`
- `medium`
- `high`

Insights are manually entered for now. No AI API integration is included in this phase.

## 5. Data Model

### `content_ideas`

- `id`
- `title`
- `platform`
- `content_type`
- `hook`
- `caption`
- `status`
- `scheduled_date`
- `notes`
- `created_at`
- `updated_at`
- `archived_at`

Rules:

- `status` is constrained to:
  - `idea`
  - `drafted`
  - `approved`
  - `posted`
- hard delete is blocked
- archived rows are preserved for history
- default lists exclude archived rows

### `ai_insights`

- `id`
- `insight_type`
- `title`
- `summary`
- `recommendation`
- `priority`
- `source_module`
- `created_at`
- `updated_at`
- `archived_at`

Rules:

- `priority` is constrained to:
  - `low`
  - `medium`
  - `high`
- `source_module` remains plain text for now
- hard delete is blocked
- archived rows are preserved for history
- default lists exclude archived rows

## 6. Business Rules

- Content status represents workflow state; archive preserves historical memory.
- Insights are manually created and manually maintained in this phase.
- Editing AI Insights is allowed because manual observations may need wording, priority, source, or interpretation corrections.
- No version history is required yet.
- No AI API calls, prompt systems, model selectors, or automation pipelines are introduced in this phase.
- Prefer correctness, clarity, and future extensibility over speculative automation.

## 7. UI Direction

Reuse the existing YOG OS design language:

- warm neutral background
- shared cards/forms/tables
- compact operational layout
- inline validation feedback
- visible filters
- visible archive state
- no new visual system

## 8. Verification Scope

The implementation should verify:

- navigation links for both routes
- create/edit/archive flow for Content Ideas
- status filter behavior for Content Ideas
- archived Content Ideas excluded from default lists
- create/edit/archive flow for AI Insights
- priority filter behavior for AI Insights
- priority filter still works after editing an insight
- archived AI Insights excluded from default lists
- no AI API integration is added
- no hard delete path exists for either module

## 9. Out of Scope

- AI API integration
- automated insight generation
- approval workflows beyond the content status field
- publishing integrations
- content calendars beyond a simple scheduled date
- insight version history
- cross-module automations

## 10. Final Principle

The Content Engine should organize creative work. AI Insights should preserve human judgment now and become automation-ready later. Neither module should fake intelligence that does not yet exist.
