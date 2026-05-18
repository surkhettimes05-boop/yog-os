import { readFileSync } from 'node:fs'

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
})
