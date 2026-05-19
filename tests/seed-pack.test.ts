import { readFileSync } from 'node:fs'

describe('demo login documentation', () => {
  it('documents that demo login uses Supabase Auth users, not seeded tables', () => {
    const doc = readFileSync('docs/demo-login.md', 'utf8')

    expect(doc).toContain('Supabase Authentication')
    expect(doc).toContain('Seeded application tables do not create auth users')
    expect(doc).toContain('Email confirmation')
    expect(doc).toContain('DEMO_LOGIN_PASSWORD')
    expect(doc).not.toContain('DemoPass123!')
  })
})

describe('operational simulation seed pack', () => {
  it('documents the deterministic demo seed workflow and idempotency rules', () => {
    const readme = readFileSync('supabase/seed/README.md', 'utf8')
    expect(readme).toContain('Migrations define schema.')
    expect(readme).toContain('Seed pack defines demo/business story.')
    expect(readme).toContain('idempotent')
    expect(readme).toContain('yog-os-nepal-fmcg-demo.sql')
  })

  it('uses stable demo-owned keys in the seed sql', () => {
    const sql = readFileSync('supabase/seed/yog-os-nepal-fmcg-demo.sql', 'utf8')
    expect(sql).toContain('DEMO-')
    expect(sql).toContain("md5('demo-retailer-'")
    expect(sql).toContain('set session_replication_role = replica')
  })

  it('defines the product validation intelligence schema contract', () => {
    const migration = readFileSync('supabase/migrations/202605180001_yog_os_v1.sql', 'utf8')

    for (const table of [
      'flavor_versions',
      'consumption_observations',
      'packaging_tests',
      'reorder_analysis',
    ]) {
      expect(migration).toContain(`create table public.${table}`)
    }

    for (const view of [
      'flavor_performance_summary',
      'packaging_issue_summary',
      'reorder_behavior_summary',
      'validation_dashboard_summary',
    ]) {
      expect(migration).toContain(`create view public.${view}`)
    }
  })

  it('defines the daily operations feed schema contract', () => {
    const migration = readFileSync('supabase/migrations/202605190001_operations_feed.sql', 'utf8')

    expect(migration).toContain('create table public.operations_feed')
    expect(migration).toContain('retailer_feedback')
    expect(migration).toContain('founder_note')
    expect(migration).toContain('create policy "authenticated users can manage operations feed"')
  })

  it('seeds deterministic operations feed memory signals', () => {
    const sql = readFileSync('supabase/seed/yog-os-nepal-fmcg-demo.sql', 'utf8')

    expect(sql).toContain('insert into public.operations_feed')
    expect(sql).toContain("md5('demo-operations-feed-'")
    expect(sql).toContain('retailer_feedback')
    expect(sql).toContain('product_feedback')
    expect(sql).toContain('packaging_issue')
    expect(sql).toContain('reorder_signal')
    expect(sql).toContain('inventory_issue')
    expect(sql).toContain('competitor_signal')
    expect(sql).toContain('founder_note')
    expect(sql).toContain('field_observation')
  })

  it('seeds deterministic product validation workflow evidence', () => {
    const sql = readFileSync('supabase/seed/yog-os-nepal-fmcg-demo.sql', 'utf8')

    expect(sql).toContain('insert into public.flavor_versions')
    expect(sql).toContain('insert into public.consumption_observations')
    expect(sql).toContain('insert into public.packaging_tests')
    expect(sql).toContain('insert into public.reorder_analysis')

    expect(sql).toContain("md5('demo-flavor-version-'")
    expect(sql).toContain("md5('demo-consumption-observation-'")
    expect(sql).toContain("md5('demo-packaging-test-'")
    expect(sql).toContain("md5('demo-reorder-analysis-'")
  })

  it('tells a coherent validation story across flavors, packaging, and repeat behavior', () => {
    const sql = readFileSync('supabase/seed/yog-os-nepal-fmcg-demo.sql', 'utf8')

    expect(sql).toContain("'Timur Lift v2'")
    expect(sql).toContain("'Base Masala v1'")
    expect(sql).toContain("'pouch_drop'")
    expect(sql).toContain("'transit_stack'")
    expect(sql).toContain("'humidity_hold'")
    expect(sql).toContain("'Repeat request after Kathmandu kirana sampling.'")
  })
})
