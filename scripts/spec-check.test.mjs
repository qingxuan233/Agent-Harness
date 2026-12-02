#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runChecks } from './spec-check.mjs';

function makeBaseFixture(dir) {
  fs.writeFileSync(
    path.join(dir, 'README.md'),
    [
      '# Test Repo',
      '> 版本：v2.0',
      '- [AGENTS.md](AGENTS.md)',
      '- [CHANGELOG.md](CHANGELOG.md)',
      '- [01-harness-architecture.md](01-harness-architecture.md)',
    ].join('\n'),
    'utf8'
  );
  fs.writeFileSync(
    path.join(dir, 'AGENTS.md'),
    [
      '# AGENTS.md',
      '> 规范版本：v2.0',
      '<!-- END-OF-PROTOCOL -->',
    ].join('\n'),
    'utf8'
  );
  fs.writeFileSync(
    path.join(dir, 'CHANGELOG.md'),
    [
      '# Changelog',
      '## [Unreleased]',
      '## [2.0.0] - 2026-12-02',
      '### Added',
      '- Initial v2 release.',
    ].join('\n'),
    'utf8'
  );
  fs.writeFileSync(
    path.join(dir, '01-harness-architecture.md'),
    ['# Architecture', '> 版本：v2.0'].join('\n'),
    'utf8'
  );
}

function withTempDir(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'spec-check-test-'));
  try {
    makeBaseFixture(dir);
    fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const tests = [
  {
    name: 'Baseline clean fixture passes (exit 0)',
    run: () => {
      withTempDir((dir) => {
        const res = runChecks(dir);
        assert.equal(res.exitCode, 0, `Expected pass, got errors: ${res.errors.join('; ')}`);
      });
    },
  },
  {
    name: 'Rejects banned status filename (spec-final.md)',
    run: () => {
      withTempDir((dir) => {
        fs.writeFileSync(path.join(dir, 'spec-final.md'), '# Bad', 'utf8');
        const res = runChecks(dir);
        assert.equal(res.exitCode, 1);
        assert.ok(res.errors.some((e) => e.includes('[NAMING]')));
      });
    },
  },
  {
    name: 'Rejects standalone generic filename (notes.md) while allowing dated snapshot',
    run: () => {
      withTempDir((dir) => {
        fs.writeFileSync(path.join(dir, 'notes.md'), '# Generic', 'utf8');
        const badRes = runChecks(dir);
        assert.equal(badRes.exitCode, 1);
        assert.ok(badRes.errors.some((e) => e.includes('[NAMING]') && e.includes('notes.md')));
      });
      withTempDir((dir) => {
        fs.writeFileSync(path.join(dir, '2026-11-13-initial-research-notes.md'), '# Snapshot', 'utf8');
        fs.appendFileSync(path.join(dir, 'README.md'), '\n- [snapshot](2026-11-13-initial-research-notes.md)\n');
        const okRes = runChecks(dir);
        assert.equal(okRes.exitCode, 0, `Expected snapshot to pass, got: ${okRes.errors.join('; ')}`);
      });
    },
  },
  {
    name: 'Rejects active spec exceeding 300 lines',
    run: () => {
      withTempDir((dir) => {
        const filler = Array.from({ length: 305 }, (_, i) => `Line ${i + 1}`).join('\n');
        fs.writeFileSync(path.join(dir, '01-harness-architecture.md'), `# Arch\n> 版本：v2.0\n${filler}`, 'utf8');
        const res = runChecks(dir);
        assert.equal(res.exitCode, 1);
        assert.ok(res.errors.some((e) => e.includes('[SIZE]') && e.includes('300 active doc limit')));
      });
    },
  },
  {
    name: 'Rejects AGENTS.md exceeding 200 lines and warns above 120 lines',
    run: () => {
      withTempDir((dir) => {
        const warnLines = Array.from({ length: 130 }, (_, i) => `- rule ${i}`).join('\n');
        fs.writeFileSync(
          path.join(dir, 'AGENTS.md'),
          `# AGENTS.md\n> 规范版本：v2.0\n${warnLines}\n<!-- END-OF-PROTOCOL -->\n`,
          'utf8'
        );
        const warnRes = runChecks(dir);
        assert.equal(warnRes.exitCode, 0);
        assert.ok(warnRes.warnings.some((w) => w.includes('120 recommended')));

        const failLines = Array.from({ length: 205 }, (_, i) => `- rule ${i}`).join('\n');
        fs.writeFileSync(
          path.join(dir, 'AGENTS.md'),
          `# AGENTS.md\n> 规范版本：v2.0\n${failLines}\n<!-- END-OF-PROTOCOL -->\n`,
          'utf8'
        );
        const failRes = runChecks(dir);
        assert.equal(failRes.exitCode, 1);
        assert.ok(failRes.errors.some((e) => e.includes('200 hard limit')));
      });
    },
  },
  {
    name: 'Rejects broken relative link and retired v1.x/v2.0 filename links',
    run: () => {
      withTempDir((dir) => {
        fs.appendFileSync(path.join(dir, '01-harness-architecture.md'), '\nSee [missing](no-such-file.md).\n');
        const res = runChecks(dir);
        assert.equal(res.exitCode, 1);
        assert.ok(res.errors.some((e) => e.includes('[LINK]') && e.includes('broken link')));
      });
      withTempDir((dir) => {
        fs.appendFileSync(path.join(dir, '01-harness-architecture.md'), '\nSee [old](01-core-spec.md).\n');
        const res = runChecks(dir);
        assert.equal(res.exitCode, 1);
        assert.ok(res.errors.some((e) => e.includes('[LINK]') && e.includes('retired filename')));
      });
      withTempDir((dir) => {
        fs.appendFileSync(path.join(dir, '01-harness-architecture.md'), '\nSee [old2](04-delivery-and-evolution.md).\n');
        const res = runChecks(dir);
        assert.equal(res.exitCode, 1);
        assert.ok(res.errors.some((e) => e.includes('[LINK]') && e.includes('retired filename')));
      });
    },
  },
  {
    name: 'Rejects markdown anchor link (#section)',
    run: () => {
      withTempDir((dir) => {
        fs.appendFileSync(path.join(dir, '01-harness-architecture.md'), '\nSee [README](README.md#top).\n');
        const res = runChecks(dir);
        assert.equal(res.exitCode, 1);
        assert.ok(res.errors.some((e) => e.includes('[LINK]') && e.includes('anchor link')));
      });
    },
  },
  {
    name: 'Rejects Windows local absolute path and emoji in active specs',
    run: () => {
      withTempDir((dir) => {
        fs.appendFileSync(path.join(dir, '01-harness-architecture.md'), '\nPath: D:\\secret\\repo\n');
        const res = runChecks(dir);
        assert.equal(res.exitCode, 1);
        assert.ok(res.errors.some((e) => e.includes('[HYGIENE]') && e.includes('Windows absolute path')));
      });
      withTempDir((dir) => {
        fs.appendFileSync(path.join(dir, '01-harness-architecture.md'), '\nRule ⛔ banned\n');
        const res = runChecks(dir);
        assert.equal(res.exitCode, 1);
        assert.ok(res.errors.some((e) => e.includes('[HYGIENE]') && e.includes('emoji/decorative marker')));
      });
    },
  },
  {
    name: 'Rejects AGENTS.md missing END-OF-PROTOCOL sentinel',
    run: () => {
      withTempDir((dir) => {
        fs.writeFileSync(path.join(dir, 'AGENTS.md'), '# AGENTS.md\n> 规范版本：v2.0\n', 'utf8');
        const res = runChecks(dir);
        assert.equal(res.exitCode, 1);
        assert.ok(res.errors.some((e) => e.includes('END-OF-PROTOCOL')));
      });
    },
  },
  {
    name: 'Rejects CHANGELOG >8 versions, version mismatch, and orphan root doc',
    run: () => {
      withTempDir((dir) => {
        const versions = Array.from({ length: 9 }, (_, i) => `## [2.0.${9 - i}] - 2026-12-0${9 - i}\n- item`).join('\n');
        fs.writeFileSync(path.join(dir, 'CHANGELOG.md'), `# Changelog\n## [Unreleased]\n${versions}\n`, 'utf8');
        const res = runChecks(dir);
        assert.equal(res.exitCode, 1);
        assert.ok(res.errors.some((e) => e.includes('[CHANGELOG]') && e.includes('exceed window limit')));
      });
      withTempDir((dir) => {
        fs.writeFileSync(path.join(dir, '01-harness-architecture.md'), '# Arch\n> 版本：v1.9\n', 'utf8');
        const res = runChecks(dir);
        assert.equal(res.exitCode, 1);
        assert.ok(res.errors.some((e) => e.includes('[VERSION]')));
      });
      withTempDir((dir) => {
        fs.writeFileSync(path.join(dir, '02-extra-guide.md'), '# Extra\n', 'utf8');
        const res = runChecks(dir);
        assert.equal(res.exitCode, 1);
        assert.ok(res.errors.some((e) => e.includes('[INDEX]') && e.includes('orphan doc')));
      });
      withTempDir((dir) => {
        fs.mkdirSync(path.join(dir, 'docs', '90-archive', 'papers'), { recursive: true });
        fs.writeFileSync(path.join(dir, 'docs', '90-archive', 'README.md'), '# Archive\n', 'utf8');
        fs.appendFileSync(path.join(dir, 'README.md'), '\n- [Archive](docs/90-archive/README.md)\n');
        fs.writeFileSync(path.join(dir, 'docs', '90-archive', 'papers', 'sample-paper.md'), '# Sample\n', 'utf8');
        const res = runChecks(dir);
        assert.equal(res.exitCode, 1);
        assert.ok(res.errors.some((e) => e.includes('[INDEX]') && e.includes('orphan archive')));
      });
    },
  },
  {
    name: 'Validates SKILL.md frontmatter name matching parent directory and description non-empty',
    run: () => {
      withTempDir((dir) => {
        const skillDir = path.join(dir, '.agents', 'skills', 'code-review');
        fs.mkdirSync(skillDir, { recursive: true });
        fs.writeFileSync(
          path.join(skillDir, 'SKILL.md'),
          '---\nname: wrong-name\ndescription: Review diffs.\n---\n# Body\n',
          'utf8'
        );
        const badRes = runChecks(dir);
        assert.equal(badRes.exitCode, 1);
        assert.ok(badRes.errors.some((e) => e.includes('[SKILL]') && e.includes('must match directory')));

        fs.writeFileSync(
          path.join(skillDir, 'SKILL.md'),
          '---\nname: code-review\ndescription: Review diffs against spec.\n---\n# Body\n',
          'utf8'
        );
        const okRes = runChecks(dir);
        assert.equal(okRes.exitCode, 0, `Expected valid SKILL.md to pass, got: ${okRes.errors.join('; ')}`);
      });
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
