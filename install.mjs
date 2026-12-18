#!/usr/bin/env node
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const root = dirname(fileURLToPath(import.meta.url));
const home = homedir();
const agentPaths = {
  codex: join(home, '.agents', 'skills'),
  'claude-code': join(home, '.claude', 'skills'),
  workbuddy: join(home, '.workbuddy', 'skills'),
  opencode: join(process.env.XDG_CONFIG_HOME || join(home, '.config'), 'opencode', 'skills'),
  antigravity: join(home, '.gemini', 'antigravity', 'skills'),
  'antigravity-cli': join(home, '.agents', 'skills'),
  openclaw: join(process.env.OPENCLAW_STATE_DIR || join(home, '.openclaw'), 'skills'),
  hermes: join(process.env.HERMES_HOME || join(home, '.hermes'), 'skills'),
  pi: join(process.env.PI_CODING_AGENT_DIR || join(home, '.pi', 'agent'), 'skills'),
};

const skillsDir = join(root, 'skills');
const names = readdirSync(skillsDir, { withFileTypes: true })
  .filter(d => d.isDirectory() && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(d.name) && existsSync(join(skillsDir, d.name, 'SKILL.md')))
  .map(d => d.name).sort();

function sameTree(a, b) {
  const x = lstatSync(a), y = lstatSync(b);
  if (x.isSymbolicLink() || y.isSymbolicLink()) return false;
  if (x.isDirectory() && y.isDirectory()) {
    const ax = readdirSync(a).sort(), bx = readdirSync(b).sort();
    return ax.length === bx.length && ax.every((n, i) => n === bx[i] && sameTree(join(a, n), join(b, n)));
  }
  return x.isFile() && y.isFile() && readFileSync(a).equals(readFileSync(b));
}

function install(name, target, dryRun) {
  const source = join(skillsDir, name);
  const destination = join(target, name);
  // Reject existing files, symlinks and modified skills by default.
  try {
    lstatSync(destination);
    if (sameTree(source, destination)) {
      console.log('Already installed: ' + destination);
      return;
    }
    throw new Error('Destination already exists and differs: ' + destination + ' (back up/move it before reinstalling)');
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  if (dryRun) {
    console.log('Would install: ' + destination);
    return;
  }
  mkdirSync(target, { recursive: true });
  const temp = mkdtempSync(join(target, '.handcrafted-'));
  try {
    cpSync(source, join(temp, name), { recursive: true, errorOnExist: true });
    // Publishers only ship regular files; refuse to overwrite a newly occupied destination.
    try { lstatSync(destination); throw new Error('Destination appeared: ' + destination); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    renameSync(join(temp, name), destination);
    console.log('Installed: ' + destination);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

try {
  const {values: v} = parseArgs({ options: {
    agent: {type:'string', multiple:true}, skill: {type:'string', multiple:true},
    'target-dir': {type:'string'}, 'dry-run': {type:'boolean'},
    list: {type:'boolean'}, help: {type:'boolean'}
  }});
  if (v.help) {
    console.log('handcrafted-skills --agent codex --skill sdd-technical-solution [--dry-run]\nRepeat --agent or --skill to select multiple. Use --list to discover skills. Use --target-dir PATH for a custom skills root.');
  } else if (v.list) {
    console.log(names.join('\n'));
    console.log('Agents: ' + Object.keys(agentPaths).join(', '));
  } else {
    if (!v.skill?.length || (!v.agent?.length && !v['target-dir'])) throw new Error('Select --skill and --agent (or --target-dir). See --help.');
    if (v['target-dir'] && v.agent?.length) throw new Error('Choose --agent or --target-dir, not both.');
    const selected = [...new Set(v.skill.flatMap(s => s === 'all' ? names : [s]))];
    for (const s of selected) if (!names.includes(s)) throw new Error('Unknown skill: ' + s);
    for (const a of v.agent || []) {
      if (a === 'doubao') throw new Error('Doubao: import the skill ZIP from the GitHub release in its skill upload UI.');
      if (!Object.hasOwn(agentPaths, a)) throw new Error('Unknown agent: ' + a + ' (use --target-dir for verified custom paths)');
    }
    const targets = v['target-dir'] ? [resolve(v['target-dir'])] : [...new Set(v.agent.map(a => resolve(agentPaths[a])))];
    for (const target of targets) for (const name of selected) install(name, target, v['dry-run']);
  }
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
