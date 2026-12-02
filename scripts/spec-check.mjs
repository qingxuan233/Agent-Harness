#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const STANDARD_UPPERCASE_ENTRIES = new Set([
  'README.md',
  'AGENTS.md',
  'CHANGELOG.md',
  'CONTRIBUTING.md',
  'SECURITY.md',
  'LICENSE.md',
]);

const BANNED_NAME_TOKENS = new Set([
  'final',
  'final2',
  'v2',
  'new',
  'latest',
  'copy',
  'temp',
]);

const BANNED_STANDALONE_NAMES = new Set([
  'notes.md',
  'misc.md',
  'document.md',
  'final.md',
  'new.md',
  'temp.md',
]);

const RETIRED_FILENAMES = new Set([
  'AGENT-PROJECT-SPEC.md',
  'appendix.md',
  '03-Agent工作规范.md',
  '04-项目推进与交付治理.md',
  'research-notes.md',
  '01-core-spec.md',
  '02-agent-workflow.md',
  '03-project-delivery.md',
  '04-doc-governance-and-anti-drift.md',
  '04-delivery-and-evolution.md',
  '05-pitfalls-and-knowledge-loop.md',
  '2026-11-13-initial-research-notes.md',
]);

const KEBAB_MD_RE = /^(?:[0-9]{2}-[a-z0-9-]+|[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-z0-9-]+|[a-z0-9]+(?:-[a-z0-9]+)*)\.md$/;
const DATED_SNAPSHOT_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}-.+\.md$/;
const MAX_FILE_BYTES = 65536; // 64KB
const ACTIVE_DOC_MAX_LINES = 300;
const AGENTS_WARN_LINES = 120;
const AGENTS_FAIL_LINES = 200;
const CHANGELOG_MAX_VERSIONS = 8;

function collectMarkdownFiles(rootDir) {
  const results = [];
  function walk(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === 'temp' || entry.name === '.tmp') {
        continue;
      }
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.md')) {
        results.push(fullPath);
      }
    }
  }
  walk(rootDir);
  return results.sort();
}

function stripFencedCodeAndInlineCode(content) {
  const lines = content.split(/\r?\n/);
  const kept = [];
  let inFence = false;
  let fenceChar = '';
  for (const line of lines) {
    const trimmed = line.trimStart();
    const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1][0];
      if (!inFence) {
        inFence = true;
        fenceChar = marker;
        kept.push('');
        continue;
      } else if (marker === fenceChar) {
        inFence = false;
        fenceChar = '';
        kept.push('');
        continue;
      }
    }
    if (inFence) {
      kept.push('');
    } else {
      kept.push(line.replace(/`[^`]*`/g, ''));
    }
  }
  return kept.join('\n');
}

function extractRelativeLinks(content) {
  const cleaned = stripFencedCodeAndInlineCode(content);
  const links = [];
  const lines = cleaned.split('\n');
  const linkRe = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;

  lines.forEach((line, idx) => {
    let match;
    while ((match = linkRe.exec(line)) !== null) {
      const target = match[1];
      if (
        target.startsWith('http://') ||
        target.startsWith('https://') ||
        target.startsWith('mailto:') ||
        target.startsWith('#')
      ) {
        continue;
      }
      links.push({ target, line: idx + 1 });
    }
  });
  return links;
}

export function runChecks(rootDir) {
  const errors = [];
  const warnings = [];
  const passed = [];

  if (!fs.existsSync(rootDir)) {
    return { exitCode: 1, errors: [`Root directory not found: ${rootDir}`], warnings, passed };
  }

  const mdFiles = collectMarkdownFiles(rootDir);
  if (mdFiles.length === 0) {
    return { exitCode: 1, errors: ['No Markdown files found in repository'], warnings, passed };
  }

  // 1. Naming check
  let namingOk = true;
  for (const filePath of mdFiles) {
    const rel = path.relative(rootDir, filePath).replace(/\\/g, '/');
    const base = path.basename(filePath);
    const isRootStandard = !rel.includes('/') && STANDARD_UPPERCASE_ENTRIES.has(base);
    const isNestedEntry =
      rel.includes('/') &&
      (base === 'README.md' || base === 'AGENTS.md' || (/\/skills\/[a-z0-9-]+\/SKILL\.md$/.test(rel) && base === 'SKILL.md'));
    if (!isRootStandard && !isNestedEntry && !KEBAB_MD_RE.test(base)) {
      errors.push(`[NAMING] ${rel}: filename must be lowercase ASCII kebab-case or an exempted entry`);
      namingOk = false;
      continue;
    }
    if (!isRootStandard && !isNestedEntry) {
      if (BANNED_STANDALONE_NAMES.has(base)) {
        errors.push(`[NAMING] ${rel}: standalone generic filename "${base}" is forbidden`);
        namingOk = false;
        continue;
      }
      const tokens = base.replace(/\.md$/, '').split('-');
      for (const tok of tokens) {
        if (BANNED_NAME_TOKENS.has(tok)) {
          errors.push(`[NAMING] ${rel}: contains banned status token "${tok}"`);
          namingOk = false;
        }
      }
    }
  }
  if (namingOk) passed.push(`Naming convention verified (${mdFiles.length} files)`);

  // 2. Size (<64KB), active doc line limit (<=300), and AGENTS.md limits + sentinel
  let sizeOk = true;
  for (const filePath of mdFiles) {
    const rel = path.relative(rootDir, filePath).replace(/\\/g, '/');
    const base = path.basename(filePath);
    const stat = fs.statSync(filePath);
    if (stat.size >= MAX_FILE_BYTES) {
      errors.push(`[SIZE] ${rel}: ${stat.size} bytes >= ${MAX_FILE_BYTES} bytes (64KB cliff)`);
      sizeOk = false;
    }
    const isSnapshot = DATED_SNAPSHOT_RE.test(base) || rel.includes('90-archive/') || rel.includes('changelog/');
    if (!isSnapshot) {
      const lineCount = fs.readFileSync(filePath, 'utf8').split(/\r?\n/).length;
      if (lineCount > ACTIVE_DOC_MAX_LINES) {
        errors.push(`[SIZE] ${rel}: ${lineCount} lines > ${ACTIVE_DOC_MAX_LINES} active doc limit`);
        sizeOk = false;
      }
    }
  }

  const agentsPath = path.join(rootDir, 'AGENTS.md');
  if (!fs.existsSync(agentsPath)) {
    errors.push('[AGENTS] Missing root AGENTS.md');
    sizeOk = false;
  } else {
    const agentsText = fs.readFileSync(agentsPath, 'utf8');
    const agentsLines = agentsText.split(/\r?\n/);
    if (agentsLines.length > AGENTS_FAIL_LINES) {
      errors.push(`[AGENTS] AGENTS.md has ${agentsLines.length} lines (> ${AGENTS_FAIL_LINES} hard limit)`);
      sizeOk = false;
    } else if (agentsLines.length > AGENTS_WARN_LINES) {
      warnings.push(`[AGENTS] AGENTS.md has ${agentsLines.length} lines (> ${AGENTS_WARN_LINES} recommended non-obvious delta target)`);
    }
    const tail = agentsLines.slice(-10).join('\n');
    if (!tail.includes('<!-- END-OF-PROTOCOL -->')) {
      errors.push('[AGENTS] AGENTS.md missing <!-- END-OF-PROTOCOL --> truncation sentinel in tail');
      sizeOk = false;
    }
  }
  if (sizeOk) passed.push('Size (<64KB), active doc <=300 lines & AGENTS.md sentinel verified');

  // 3. Relative link integrity & retired filename checks
  let linksOk = true;
  let linkCount = 0;
  for (const filePath of mdFiles) {
    const rel = path.relative(rootDir, filePath).replace(/\\/g, '/');
    const text = fs.readFileSync(filePath, 'utf8');
    const links = extractRelativeLinks(text);
    const dir = path.dirname(filePath);

    for (const { target, line } of links) {
      linkCount++;
      if (target.includes('#')) {
        errors.push(`[LINK] ${rel}:${line}: anchor link "${target}" is forbidden`);
        linksOk = false;
        continue;
      }
      if (target.startsWith('/') || /^[A-Za-z]:/.test(target)) {
        errors.push(`[LINK] ${rel}:${line}: absolute path "${target}" is forbidden`);
        linksOk = false;
        continue;
      }
      if (target.includes('temp/') || target.includes('.tmp/')) {
        errors.push(`[LINK] ${rel}:${line}: link to temp/ is forbidden ("${target}")`);
        linksOk = false;
        continue;
      }
      const cleanTarget = target.replace(/^<|>$/g, '');
      const baseTarget = path.basename(cleanTarget);
      if (RETIRED_FILENAMES.has(baseTarget)) {
        errors.push(`[LINK] ${rel}:${line}: references retired filename "${baseTarget}"`);
        linksOk = false;
        continue;
      }
      const resolved = path.resolve(dir, cleanTarget);
      if (!fs.existsSync(resolved)) {
        errors.push(`[LINK] ${rel}:${line}: broken link target "${cleanTarget}"`);
        linksOk = false;
      }
    }
  }
  if (linksOk) passed.push(`Relative link integrity verified (${linkCount} links)`);

  // 4. Hygiene: local absolute paths, secrets, and emoji in active docs
  let hygieneOk = true;
  const winDriveRe = /\b[A-Za-z]:\\(?:[^\s`'")]+)/g;
  const unixHomeRe = /(?:^|[\s(])(\/(?:Users|home)\/[A-Za-z0-9._-]+)/g;
  const secretRe = /(-----BEGIN [A-Z ]+ PRIVATE KEY-----|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16})/;
  const emojiRe = /[\p{Emoji_Presentation}\u26D4]/u;

  for (const filePath of mdFiles) {
    const rel = path.relative(rootDir, filePath).replace(/\\/g, '/');
    const base = path.basename(filePath);
    const isSnapshot = DATED_SNAPSHOT_RE.test(base) || rel.includes('90-archive/');
    const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);

    lines.forEach((line, idx) => {
      if (winDriveRe.test(line)) {
        errors.push(`[HYGIENE] ${rel}:${idx + 1}: contains Windows absolute path`);
        hygieneOk = false;
      }
      winDriveRe.lastIndex = 0;

      if (unixHomeRe.test(line)) {
        errors.push(`[HYGIENE] ${rel}:${idx + 1}: contains local Unix home path`);
        hygieneOk = false;
      }
      unixHomeRe.lastIndex = 0;

      if (secretRe.test(line)) {
        errors.push(`[HYGIENE] ${rel}:${idx + 1}: potential credential/private key detected`);
        hygieneOk = false;
      }

      if (!isSnapshot && emojiRe.test(line)) {
        errors.push(`[HYGIENE] ${rel}:${idx + 1}: emoji/decorative marker is forbidden in active specs`);
        hygieneOk = false;
      }
    });
  }
  if (hygieneOk) passed.push('Path, credential & no-emoji hygiene verified');

  // 5. CHANGELOG windowing & cross-file version consistency
  let versionOk = true;
  const changelogPath = path.join(rootDir, 'CHANGELOG.md');
  const readmePath = path.join(rootDir, 'README.md');
  const archPath = path.join(rootDir, '01-harness-architecture.md');

  if (!fs.existsSync(changelogPath)) {
    errors.push('[CHANGELOG] Missing root CHANGELOG.md');
    versionOk = false;
  } else {
    const chText = fs.readFileSync(changelogPath, 'utf8');
    if (!/^##\s+\[Unreleased\]/m.test(chText)) {
      errors.push('[CHANGELOG] Missing "## [Unreleased]" section');
      versionOk = false;
    }
    const releasedMatches = [...chText.matchAll(/^##\s+\[(\d+\.\d+\.\d+)\]\s+-\s+\d{4}-\d{2}-\d{2}/gm)];
    if (releasedMatches.length === 0) {
      errors.push('[CHANGELOG] No released version headings found');
      versionOk = false;
    } else if (releasedMatches.length > CHANGELOG_MAX_VERSIONS) {
      errors.push(`[CHANGELOG] ${releasedMatches.length} released versions exceed window limit (${CHANGELOG_MAX_VERSIONS})`);
      versionOk = false;
    }

    const latestSemver = releasedMatches[0]?.[1];
    const latestMajorMinor = latestSemver ? latestSemver.split('.').slice(0, 2).join('.') : null;

    const checks = [
      { name: 'README.md', path: readmePath, re: /版本：v(\d+\.\d+)/ },
      { name: 'AGENTS.md', path: agentsPath, re: /规范版本：v(\d+\.\d+)/ },
      { name: '01-harness-architecture.md', path: archPath, re: /版本：v(\d+\.\d+)/ },
    ];
    for (const item of checks) {
      if (!fs.existsSync(item.path)) {
        errors.push(`[VERSION] Missing ${item.name}`);
        versionOk = false;
        continue;
      }
      const txt = fs.readFileSync(item.path, 'utf8');
      const m = txt.match(item.re);
      if (!m) {
        errors.push(`[VERSION] Could not parse version header in ${item.name}`);
        versionOk = false;
      } else if (latestMajorMinor && m[1] !== latestMajorMinor) {
        errors.push(`[VERSION] ${item.name} reports v${m[1]}, but CHANGELOG latest is v${latestSemver}`);
        versionOk = false;
      }
    }
  }
  if (versionOk) passed.push('CHANGELOG window & cross-file version consistency verified');

  // 6. Index coverage: root docs in README.md, archive docs in docs/90-archive/README.md, changelog archives in CHANGELOG.md
  let indexOk = true;
  if (fs.existsSync(readmePath)) {
    const readmeText = fs.readFileSync(readmePath, 'utf8');
    const readmeResolved = new Set(
      extractRelativeLinks(readmeText).map((l) =>
        path.relative(rootDir, path.resolve(rootDir, l.target.replace(/^<|>$/g, ''))).replace(/\\/g, '/')
      )
    );
    const rootMds = mdFiles
      .filter((f) => !path.relative(rootDir, f).includes(path.sep))
      .map((f) => path.basename(f))
      .filter((b) => b !== 'README.md');
    for (const base of rootMds) {
      if (!readmeResolved.has(base)) {
        errors.push(`[INDEX] Root document "${base}" is not linked in README.md (orphan doc)`);
        indexOk = false;
      }
    }

    const archiveDir = path.join(rootDir, 'docs', '90-archive');
    if (fs.existsSync(archiveDir)) {
      const archiveIndexPath = path.join(archiveDir, 'README.md');
      if (!fs.existsSync(archiveIndexPath)) {
        errors.push('[INDEX] Missing docs/90-archive/README.md index');
        indexOk = false;
      } else {
        if (!readmeResolved.has('docs/90-archive/README.md')) {
          errors.push('[INDEX] docs/90-archive/README.md is not linked in root README.md');
          indexOk = false;
        }
        const archiveIndexText = fs.readFileSync(archiveIndexPath, 'utf8');
        const archiveResolved = new Set(
          extractRelativeLinks(archiveIndexText).map((l) =>
            path.relative(rootDir, path.resolve(archiveDir, l.target.replace(/^<|>$/g, ''))).replace(/\\/g, '/')
          )
        );
        const archiveMds = mdFiles
          .map((f) => path.relative(rootDir, f).replace(/\\/g, '/'))
          .filter(
            (rel) =>
              rel.startsWith('docs/90-archive/') &&
              rel !== 'docs/90-archive/README.md' &&
              !rel.startsWith('docs/90-archive/full-texts/') &&
              !rel.startsWith('docs/90-archive/originals/')
          );
        for (const rel of archiveMds) {
          if (!archiveResolved.has(rel)) {
            errors.push(`[INDEX] Archived document "${rel}" is not linked in docs/90-archive/README.md (orphan archive)`);
            indexOk = false;
          }
        }

        // Hierarchical sub-index coverage for full-texts/ and originals/
        for (const sub of ['full-texts', 'originals']) {
          const subDir = path.join(archiveDir, sub);
          if (fs.existsSync(subDir)) {
            const subIndexRel = `docs/90-archive/${sub}/README.md`;
            const subIndexPath = path.join(subDir, 'README.md');
            if (!fs.existsSync(subIndexPath)) {
              errors.push(`[INDEX] Missing ${subIndexRel} sub-index`);
              indexOk = false;
            } else {
              if (!archiveResolved.has(subIndexRel)) {
                errors.push(`[INDEX] ${subIndexRel} is not linked in docs/90-archive/README.md`);
                indexOk = false;
              }
              const subText = fs.readFileSync(subIndexPath, 'utf8');
              const subResolved = new Set(
                extractRelativeLinks(subText).map((l) =>
                  path.relative(rootDir, path.resolve(subDir, l.target.replace(/^<|>$/g, ''))).replace(/\\/g, '/')
                )
              );
              const subMds = mdFiles
                .map((f) => path.relative(rootDir, f).replace(/\\/g, '/'))
                .filter((rel) => rel.startsWith(`docs/90-archive/${sub}/`) && rel !== subIndexRel);
              for (const rel of subMds) {
                if (!subResolved.has(rel)) {
                  errors.push(`[INDEX] Sub-archive "${rel}" is not linked in ${subIndexRel} (orphan archive)`);
                  indexOk = false;
                }
              }
            }
          }
        }
      }
    }

    const changelogDir = path.join(rootDir, 'changelog');
    if (fs.existsSync(changelogDir) && fs.existsSync(changelogPath)) {
      const chText = fs.readFileSync(changelogPath, 'utf8');
      const chResolved = new Set(
        extractRelativeLinks(chText).map((l) =>
          path.relative(rootDir, path.resolve(rootDir, l.target.replace(/^<|>$/g, ''))).replace(/\\/g, '/')
        )
      );
      const chMds = mdFiles
        .map((f) => path.relative(rootDir, f).replace(/\\/g, '/'))
        .filter((rel) => rel.startsWith('changelog/'));
      for (const rel of chMds) {
        if (!chResolved.has(rel)) {
          errors.push(`[INDEX] Changelog archive "${rel}" is not linked in CHANGELOG.md`);
          indexOk = false;
        }
      }
    }
  }
  if (indexOk) passed.push('Index coverage (root, archive & changelog) verified');

  // 7. Agent Skills specification validation (agentskills.io frontmatter contract when SKILL.md exists)
  let skillsOk = true;
  const skillFiles = mdFiles.filter((f) => path.basename(f) === 'SKILL.md');
  const SKILL_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  for (const sf of skillFiles) {
    const rel = path.relative(rootDir, sf).replace(/\\/g, '/');
    const parentDir = path.basename(path.dirname(sf));
    const content = fs.readFileSync(sf, 'utf8');
    const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!fmMatch) {
      errors.push(`[SKILL] ${rel}: missing YAML frontmatter (agentskills.io spec)`);
      skillsOk = false;
      continue;
    }
    const fm = fmMatch[1];
    const nameMatch = fm.match(/^name:\s*["']?([^"'\r\n]+)["']?/m);
    const descMatch = fm.match(/^description:\s*["']?([^"'\r\n]+)["']?/m);
    if (!nameMatch || !SKILL_NAME_RE.test(nameMatch[1].trim()) || nameMatch[1].trim().length > 64) {
      errors.push(`[SKILL] ${rel}: invalid or missing frontmatter "name"`);
      skillsOk = false;
    } else if (nameMatch[1].trim() !== parentDir) {
      errors.push(`[SKILL] ${rel}: frontmatter name "${nameMatch[1].trim()}" must match directory "${parentDir}"`);
      skillsOk = false;
    }
    if (!descMatch || descMatch[1].trim().length === 0 || descMatch[1].trim().length > 1024) {
      errors.push(`[SKILL] ${rel}: missing or oversized frontmatter "description"`);
      skillsOk = false;
    }
  }
  if (skillFiles.length > 0 && skillsOk) {
    passed.push(`Agent Skills specification verified (${skillFiles.length} skills)`);
  }

  const exitCode = errors.length > 0 ? 1 : 0;
  return { exitCode, errors, warnings, passed };
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--skip')) {
    console.log('STATUS: SKIPPED (exit code 3)');
    process.exit(3);
  }
  let rootDir = process.cwd();
  const rootIdx = args.indexOf('--root');
  if (rootIdx !== -1 && args[rootIdx + 1]) {
    rootDir = path.resolve(args[rootIdx + 1]);
  }

  const result = runChecks(rootDir);
  for (const p of result.passed) console.log(`PASS: ${p}`);
  for (const w of result.warnings) console.warn(`WARN: ${w}`);
  for (const e of result.errors) console.error(`FAIL: ${e}`);
  console.log(`STATUS: ${result.exitCode === 0 ? 'VERIFIED' : 'FAILED'} (exit code ${result.exitCode})`);
  process.exit(result.exitCode);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
