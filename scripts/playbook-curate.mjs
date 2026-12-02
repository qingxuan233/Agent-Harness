#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const DEFAULT_MAX_ACTIVE = 40;
const DEFAULT_RETIRE_NET_SCORE = -3;

function normalizeKey(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, ' ')
    .trim();
}

function normalizeTags(tags) {
  if (!Array.isArray(tags)) return [];
  const seen = new Set();
  for (const t of tags) {
    const clean = String(t || '').trim().toLowerCase();
    if (clean) seen.add(clean);
  }
  return [...seen].sort();
}

function formatId(num) {
  return `PB-${String(num).padStart(3, '0')}`;
}

export function createEmptyPlaybook() {
  return {
    schema_version: '1.1',
    next_id: 1,
    active: [],
    retired: [],
  };
}

function linkRelatedEntries(entry, activeList) {
  const entryTags = new Set(entry.tags || []);
  for (const other of activeList) {
    if (other.id === entry.id) continue;
    const sameDomain = other.domain === entry.domain;
    const sharedTag = (other.tags || []).some((t) => entryTags.has(t));
    if (sharedTag || (sameDomain && entryTags.size === 0 && (other.tags || []).length === 0)) {
      if (!entry.links.includes(other.id)) entry.links.push(other.id);
      if (!Array.isArray(other.links)) other.links = [];
      if (!other.links.includes(entry.id)) other.links.push(entry.id);
    }
  }
  entry.links.sort();
}

export function curatePlaybook(inputPlaybook, delta, options = {}) {
  const maxActive = options.maxActive ?? DEFAULT_MAX_ACTIVE;
  const retireThreshold = options.retireThreshold ?? DEFAULT_RETIRE_NET_SCORE;
  const today = options.today ?? new Date().toISOString().slice(0, 10);

  const playbook = structuredClone(inputPlaybook || createEmptyPlaybook());
  playbook.schema_version = '1.1';
  if (!Array.isArray(playbook.active)) playbook.active = [];
  if (!Array.isArray(playbook.retired)) playbook.retired = [];
  if (typeof playbook.next_id !== 'number' || playbook.next_id < 1) {
    playbook.next_id = 1;
  }

  const byId = new Map(playbook.active.map((item) => [item.id, item]));
  for (const item of playbook.active) {
    if (!Array.isArray(item.tags)) item.tags = [];
    if (!Array.isArray(item.links)) item.links = [];
    if (!Array.isArray(item.sources)) item.sources = [];
  }

  const stats = { added: 0, merged: 0, voted: 0, linked: 0, sensorUpgraded: 0, retired: 0 };

  // 1. Apply incremental additions with deterministic deduplication & A-Mem bidirectional linking
  for (const add of delta?.adds || []) {
    if (!add.symptom || !add.fix) {
      throw new Error('Delta add entry requires non-empty "symptom" and "fix"');
    }
    const sig = `${normalizeKey(add.domain || 'general')}::${normalizeKey(add.symptom)}`;
    const existing = playbook.active.find(
      (x) => `${normalizeKey(x.domain || 'general')}::${normalizeKey(x.symptom)}` === sig
    );
    const addTags = normalizeTags(add.tags);
    const addLinks = Array.isArray(add.links) ? add.links.map(String) : [];

    if (existing) {
      existing.helpful = (existing.helpful || 0) + 1;
      existing.updated = today;
      for (const t of addTags) {
        if (!existing.tags.includes(t)) existing.tags.push(t);
      }
      existing.tags.sort();
      for (const l of addLinks) {
        if (!existing.links.includes(l)) existing.links.push(l);
      }
      existing.links.sort();
      if (add.source && !existing.sources.includes(add.source)) {
        existing.sources.push(add.source);
      }
      stats.merged++;
      continue;
    }

    const id = formatId(playbook.next_id++);
    const entry = {
      id,
      domain: add.domain || 'general',
      symptom: add.symptom.trim(),
      root_cause: (add.root_cause || '待补充').trim(),
      fix: add.fix.trim(),
      verify_cmd: (add.verify_cmd || '待验证').trim(),
      tags: addTags,
      links: [...new Set(addLinks)].sort(),
      sensor_backed: Boolean(add.sensor_backed),
      sensor_path: add.sensor_path || null,
      helpful: 1,
      harmful: 0,
      created: today,
      updated: today,
      sources: add.source ? [add.source] : [],
    };
    linkRelatedEntries(entry, playbook.active);
    stats.linked += entry.links.length;
    playbook.active.push(entry);
    byId.set(id, entry);
    stats.added++;
  }

  // 2. Apply explicit bidirectional links (A-Mem Zettelkasten link updates)
  for (const linkOp of delta?.links || []) {
    const a = byId.get(linkOp.from);
    const b = byId.get(linkOp.to);
    if (!a || !b || a.id === b.id) continue;
    if (!a.links.includes(b.id)) {
      a.links.push(b.id);
      a.links.sort();
      stats.linked++;
    }
    if (!b.links.includes(a.id)) {
      b.links.push(a.id);
      b.links.sort();
    }
  }

  // 3. Apply helpful / harmful votes from Reflector
  for (const vote of delta?.votes || []) {
    const item = byId.get(vote.id);
    if (!item) continue;
    if (vote.verdict === 'helpful') {
      item.helpful = (item.helpful || 0) + 1;
      item.updated = today;
      stats.voted++;
    } else if (vote.verdict === 'harmful') {
      item.harmful = (item.harmful || 0) + 1;
      item.updated = today;
      stats.voted++;
    }
  }

  // 4. Record sensor upgrades
  for (const up of delta?.sensor_upgrades || []) {
    const item = byId.get(up.id);
    if (!item) continue;
    item.sensor_backed = true;
    item.sensor_path = up.sensor_path || item.sensor_path || 'ci-gate';
    item.updated = today;
    stats.sensorUpgraded++;
  }

  // 5. Retire negative-utility or sensor-superseded entries (never silently delete)
  const stillActive = [];
  for (const item of playbook.active) {
    const net = (item.helpful || 0) - (item.harmful || 0);
    if (net <= retireThreshold) {
      playbook.retired.push({
        ...item,
        retired_at: today,
        retire_reason: `net_score=${net} <= ${retireThreshold}`,
      });
      stats.retired++;
    } else if (item.sensor_backed && options.retireSensorBacked) {
      playbook.retired.push({
        ...item,
        retired_at: today,
        retire_reason: `sensor_backed:${item.sensor_path || 'gate'}`,
      });
      stats.retired++;
    } else {
      stillActive.push(item);
    }
  }
  playbook.active = stillActive;

  // 6. Enforce maxActive cap by retiring sensor-backed or lowest-utility entries first
  while (playbook.active.length > maxActive) {
    playbook.active.sort((a, b) => {
      if (a.sensor_backed !== b.sensor_backed) return a.sensor_backed ? -1 : 1;
      const netA = (a.helpful || 0) - (a.harmful || 0);
      const netB = (b.helpful || 0) - (b.harmful || 0);
      if (netA !== netB) return netA - netB;
      return a.id.localeCompare(b.id);
    });
    const removed = playbook.active.shift();
    playbook.retired.push({
      ...removed,
      retired_at: today,
      retire_reason: `cap_exceeded(>${maxActive})`,
    });
    stats.retired++;
  }

  playbook.active.sort((a, b) => a.id.localeCompare(b.id));
  return { playbook, stats };
}

export function queryPlaybook(playbook, opts = {}) {
  const domain = opts.domain;
  const tag = opts.tag ? String(opts.tag).trim().toLowerCase() : null;
  const top = opts.top ?? 10;
  const includeLinked = Boolean(opts.includeLinked);

  let items = [...(playbook?.active || [])];
  if (domain) {
    items = items.filter((i) => i.domain === domain);
  }
  if (tag) {
    items = items.filter((i) => (i.tags || []).includes(tag));
  }
  items.sort((a, b) => {
    const netB = (b.helpful || 0) - (b.harmful || 0);
    const netA = (a.helpful || 0) - (a.harmful || 0);
    if (netB !== netA) return netB - netA;
    return a.id.localeCompare(b.id);
  });

  const primary = items.slice(0, top);
  if (!includeLinked) return primary;

  const byId = new Map((playbook?.active || []).map((i) => [i.id, i]));
  const seen = new Set(primary.map((i) => i.id));
  const expanded = [...primary];
  for (const item of primary) {
    for (const linkId of item.links || []) {
      if (expanded.length >= top * 2) break;
      if (!seen.has(linkId) && byId.has(linkId)) {
        seen.add(linkId);
        expanded.push(byId.get(linkId));
      }
    }
  }
  return expanded;
}

export function renderPlaybookMarkdown(playbook) {
  const lines = [
    '# Playbook (ACE + A-Mem Incremental View)',
    '',
    `> Active: ${playbook.active.length} | Retired: ${playbook.retired.length} | Next ID: ${formatId(playbook.next_id)}`,
    '',
  ];
  for (const item of playbook.active) {
    const net = (item.helpful || 0) - (item.harmful || 0);
    const tagsStr = (item.tags || []).length > 0 ? item.tags.join(', ') : 'none';
    const linksStr = (item.links || []).length > 0 ? item.links.join(', ') : 'none';
    lines.push(`### ${item.id} [${item.domain}] ${item.symptom}`);
    lines.push(`- 根因：${item.root_cause}`);
    lines.push(`- 做法：${item.fix}（验证：\`${item.verify_cmd}\`）`);
    lines.push(`- 元数据：tags=[${tagsStr}] ｜ links=[${linksStr}]`);
    lines.push(`- 状态：net=${net} (+${item.helpful}/-${item.harmful}) ｜ 自动兜底：${item.sensor_backed ? item.sensor_path : '无'}`);
    lines.push('');
  }
  return lines.join('\n');
}

function getArg(args, flag) {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null;
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--skip')) {
    console.log('STATUS: SKIPPED (exit code 3)');
    process.exit(3);
  }

  const queryFile = getArg(args, '--query');
  if (queryFile) {
    const pb = JSON.parse(fs.readFileSync(path.resolve(queryFile), 'utf8'));
    const domain = getArg(args, '--domain');
    const tag = getArg(args, '--tag');
    const topRaw = getArg(args, '--top');
    const top = topRaw ? Number(topRaw) : 10;
    const includeLinked = args.includes('--include-linked');
    const items = queryPlaybook(pb, { domain, tag, top, includeLinked });
    console.log(JSON.stringify({ count: items.length, items }, null, 2));
    process.exit(0);
  }

  const playbookPath = getArg(args, '--playbook');
  const deltaPath = getArg(args, '--delta');
  if (!playbookPath || !deltaPath) {
    console.error('Usage: playbook-curate.mjs --playbook <file> --delta <file> [--write] [--markdown <out>] | --query <file> [--domain <d>] [--tag <t>] [--top <N>] [--include-linked]');
    process.exit(1);
  }

  const absPb = path.resolve(playbookPath);
  const absDelta = path.resolve(deltaPath);
  const pb = fs.existsSync(absPb) ? JSON.parse(fs.readFileSync(absPb, 'utf8')) : createEmptyPlaybook();
  const delta = JSON.parse(fs.readFileSync(absDelta, 'utf8'));

  const { playbook, stats } = curatePlaybook(pb, delta, {
    retireSensorBacked: args.includes('--retire-sensor-backed'),
  });

  if (args.includes('--write')) {
    fs.writeFileSync(absPb, JSON.stringify(playbook, null, 2) + '\n', 'utf8');
  }
  const mdOut = getArg(args, '--markdown');
  if (mdOut) {
    fs.writeFileSync(path.resolve(mdOut), renderPlaybookMarkdown(playbook), 'utf8');
  }

  console.log(`CURATE_OK: added=${stats.added} merged=${stats.merged} voted=${stats.voted} linked=${stats.linked} sensorUpgraded=${stats.sensorUpgraded} retired=${stats.retired} active=${playbook.active.length}`);
  process.exit(0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
