# Local Demo Login Documentation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Document one deterministic local-only demo login creation path without changing production auth behavior.

**Architecture:** Keep the feature entirely in documentation. Add the same explicit local-only demo user instructions to the seed README and the main README so verification can be repeated honestly after a local reset.

**Tech Stack:** Markdown documentation, Supabase local CLI/API workflow.

---

### Task 1: Document the deterministic local demo user

**Files:**
- Modify: `supabase/seed/README.md`
- Modify: `README.md`

- [ ] **Step 1: Add a local demo login section to the seed README**

Document:
- email `demo-verifier@yog.local`
- password `DemoPass123!`
- local-only scope
- exact local user creation command using the local project URL and service-role key from `npx supabase status`

- [ ] **Step 2: Add a matching local demo login note to the main README**

Place it near local Supabase setup and make clear:
- normal `/login` is still used
- no production bypass exists

- [ ] **Step 3: Verify the docs contain the deterministic credentials and local-only wording**

Run:
```powershell
Select-String -Path README.md,supabase/seed/README.md -Pattern 'demo-verifier@yog.local','DemoPass123!','local/demo only'
```
Expected: both files contain the documented local demo user guidance.

- [ ] **Step 4: Commit**

```powershell
git add README.md supabase/seed/README.md
git commit -m "docs: document local demo login"
```

## Self-Review

- Spec coverage: complete
- Placeholder scan: none
- Type consistency: not applicable for documentation-only change
