# Content Engine and AI Insights Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Content Engine and AI Insights modules to YOG OS with archive semantics, filtering, and manual workflows only.

**Architecture:** Extend the existing server-first Next.js/Supabase app with two new tables, enum-backed workflow fields, RLS-preserving patterns, route modules, and shared UI primitives. Reuse the create/edit/archive conventions already established in Products, Retailers, Product Tests, and Field Reports.

**Tech Stack:** Next.js, TypeScript, Tailwind CSS, Supabase, PostgreSQL, Vitest/Testing Library.

---

## Task 1: Extend schema and validation
- Add `content_ideas` and `ai_insights`
- Add enums, triggers, delete guards, indexes, RLS
- Extend `src/lib/validation.ts`
- Extend `tests/schema.sql.md`

## Task 2: Add navigation and Content Engine
- Add app-shell link
- Add route, queries, actions, form, table, archive control
- Add status filter
- Add tests

## Task 3: Add AI Insights
- Add app-shell link
- Add route, queries, actions, form, table, archive control
- Add priority filter
- Add tests

## Task 4: Final verification
- Run full tests, lint, build
- Run locally
- Verify specification checklist
- Commit final fixes
