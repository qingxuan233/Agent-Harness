#!/usr/bin/env node
import assert from 'node:assert/strict';
import {
  createEmptyPlaybook,
  curatePlaybook,
  queryPlaybook,
  renderPlaybookMarkdown,
} from './playbook-curate.mjs';

const tests = [
  {
    name: 'Incremental adds preserve monotonic IDs without rewriting prior items (anti-collapse)',
    run: () => {
      const pb0 = createEmptyPlaybook();
      const r1 = curatePlaybook(
        pb0,
        {
          adds: [
            {
              domain: 'api',
              symptom: 'Timeout returns 503 instead of 202',
              root_cause: 'Exception matcher missed SocketTimeoutException',
              fix: 'Map downstream timeout to 202 + monitor Location header',
              verify_cmd: 'npm run test:contract -- timeout',
              tags: ['timeout', 'http-202'],
              source: 'PR-12',
            },
          ],
        },
        { today: '2026-12-02' }
      );
      assert.equal(r1.playbook.active.length, 1);
      assert.equal(r1.playbook.active[0].id, 'PB-001');
      assert.equal(r1.playbook.next_id, 2);

      const r2 = curatePlaybook(
        r1.playbook,
        {
          adds: [
            {
              domain: 'kafka',
              symptom: 'Spring adds __TypeId__ header breaking contract',
              root_cause: 'Default JsonSerializer emits type headers',
              fix: 'Disable ADD_TYPE_INFO_HEADERS in producer config',
              verify_cmd: 'npm run test:kafka',
              tags: ['kafka', 'wire-contract'],
              source: 'PR-14',
            },
          ],
        },
        { today: '2026-12-02' }
      );
      assert.equal(r2.playbook.active.length, 2);
      assert.equal(r2.playbook.active[0].id, 'PB-001');
      assert.equal(r2.playbook.active[1].id, 'PB-002');
    },
  },
  {
    name: 'Deterministic deduplication merges matching symptom and increments helpful count',
    run: () => {
      const pb0 = createEmptyPlaybook();
      const r1 = curatePlaybook(pb0, {
        adds: [{ domain: 'api', symptom: 'Timeout returns 503', fix: 'Return 202', tags: ['timeout'], source: 'PR-1' }],
      });
      const r2 = curatePlaybook(r1.playbook, {
        adds: [{ domain: 'api', symptom: 'timeout returns 503!', fix: 'Return 202', tags: ['retry'], source: 'PR-5' }],
      });
      assert.equal(r2.playbook.active.length, 1);
      assert.equal(r2.stats.merged, 1);
      assert.equal(r2.playbook.active[0].helpful, 2);
      assert.deepEqual(r2.playbook.active[0].tags, ['retry', 'timeout']);
      assert.deepEqual(r2.playbook.active[0].sources, ['PR-1', 'PR-5']);
    },
  },
  {
    name: 'A-Mem bidirectional linking connects shared tags across domains and supports multi-hop query',
    run: () => {
      const r1 = curatePlaybook(createEmptyPlaybook(), {
        adds: [
          { domain: 'api', symptom: 'Timeout returns 503', fix: 'Return 202', tags: ['contract', 'timeout'] },
          { domain: 'kafka', symptom: 'Null optional categories field', fix: 'Omit null field', tags: ['contract'] },
          { domain: 'ui', symptom: 'Button focus ring clipped', fix: 'Add outline offset', tags: ['a11y'] },
        ],
      });
      const pb = r1.playbook;
      assert.ok(pb.active[0].links.includes('PB-002'));
      assert.ok(pb.active[1].links.includes('PB-001'));
      assert.equal(pb.active[2].links.length, 0);

      const multiHop = queryPlaybook(pb, { tag: 'timeout', top: 1, includeLinked: true });
      assert.equal(multiHop.length, 2);
      assert.deepEqual(
        multiHop.map((x) => x.id),
        ['PB-001', 'PB-002']
      );
    },
  },
  {
    name: 'Negative net votes retire harmful entry to retired[] without silent deletion or ID reuse',
    run: () => {
      const pb0 = createEmptyPlaybook();
      const r1 = curatePlaybook(pb0, {
        adds: [{ domain: 'lint', symptom: 'Bad heuristic', fix: 'Ignore', source: 'PR-2' }],
      });
      const r2 = curatePlaybook(r1.playbook, {
        votes: [
          { id: 'PB-001', verdict: 'harmful' },
          { id: 'PB-001', verdict: 'harmful' },
          { id: 'PB-001', verdict: 'harmful' },
          { id: 'PB-001', verdict: 'harmful' },
        ],
      });
      assert.equal(r2.playbook.active.length, 0);
      assert.equal(r2.playbook.retired.length, 1);
      assert.equal(r2.playbook.retired[0].id, 'PB-001');
      assert.equal(r2.playbook.next_id, 2);
    },
  },
  {
    name: 'Cap enforcement prioritizes retiring sensor-backed entries first',
    run: () => {
      let pb = createEmptyPlaybook();
      pb = curatePlaybook(pb, {
        adds: [
          { domain: 'sec', symptom: 'No hardcoded keys', fix: 'Use env', sensor_backed: true, sensor_path: 'gitleaks' },
          { domain: 'ui', symptom: 'Button focus ring', fix: 'Keep outline', sensor_backed: false },
          { domain: 'db', symptom: 'Use expand-contract', fix: 'Add before drop', sensor_backed: false },
        ],
      }).playbook;

      const capped = curatePlaybook(pb, {}, { maxActive: 2 });
      assert.equal(capped.playbook.active.length, 2);
      assert.equal(capped.playbook.retired.length, 1);
      assert.equal(capped.playbook.retired[0].id, 'PB-001');
    },
  },
  {
    name: 'Queryable CLI helper filters by domain, ranks by utility, and renders markdown',
    run: () => {
      const pb = curatePlaybook(createEmptyPlaybook(), {
        adds: [
          { domain: 'api', symptom: 'S1', fix: 'F1', tags: ['t1'] },
          { domain: 'api', symptom: 'S2', fix: 'F2', tags: ['t2'] },
          { domain: 'db', symptom: 'S3', fix: 'F3', tags: ['t3'] },
        ],
        votes: [{ id: 'PB-002', verdict: 'helpful' }],
      }).playbook;

      const topApi = queryPlaybook(pb, { domain: 'api', top: 1 });
      assert.equal(topApi.length, 1);
      assert.equal(topApi[0].id, 'PB-002');
      const md = renderPlaybookMarkdown(pb);
      assert.ok(md.includes('PB-002 [api] S2'));
      assert.ok(md.includes('tags=[t2]'));
    },
  },
];

let failed = 0;
for (const t of tests) {
  try {
    t.run();
    console.log(`PASS: ${t.name}`);
  } catch (err) {
    failed++;
    console.error(`FAIL: ${t.name} -> ${err.message}`);
  }
}

console.log(`SUMMARY: ${tests.length - failed}/${tests.length} tests passed`);
process.exit(failed > 0 ? 1 : 0);
