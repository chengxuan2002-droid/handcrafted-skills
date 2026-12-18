import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
const name = 'sdd-technical-solution';
test('all supported default paths, complete copy, idempotence, conflict and dry run', () => {
  const home = mkdtempSync(join(tmpdir(), 'skills-test-'));
  const env = {...process.env, HOME:home, USERPROFILE:home, XDG_CONFIG_HOME:join(home,'.config'), HERMES_HOME:join(home,'.hermes'), OPENCLAW_STATE_DIR:join(home,'.openclaw'), PI_CODING_AGENT_DIR:join(home,'.pi','agent')};
  const run = (...args) => spawnSync(process.execPath,['install.mjs',...args],{env,encoding:'utf8'});
  const paths = { codex: '.agents/skills','claude-code':'.claude/skills', workbuddy:'.workbuddy/skills', opencode:'.config/opencode/skills', antigravity:'.gemini/antigravity/skills','antigravity-cli':'.agents/skills',openclaw:'.openclaw/skills',hermes:'.hermes/skills',pi:'.pi/agent/skills'};
  try {
    for (const [agent,path] of Object.entries(paths)) {
      const args=['--agent',agent,'--skill',name];
      const dst=join(home,path,name,'SKILL.md');
      if (!existsSync(dst)) {
        assert.equal(run(...args,'--dry-run').status,0);
        assert.equal(existsSync(dst),false);
      }
      const r=run(...args); assert.equal(r.status,0,r.stderr);
      assert.deepEqual(readFileSync(dst),readFileSync(join('skills',name,'SKILL.md')));
      assert.equal(run(...args).status,0);
    }
    const dst=join(home,'.claude','skills',name,'SKILL.md');
    writeFileSync(dst,'custom');
    assert.notEqual(run('--agent','claude-code','--skill',name).status,0);
    assert.equal(readFileSync(dst,'utf8'),'custom');
    assert.notEqual(run('--agent','codex','--skill','../escape').status,0);
    assert.notEqual(run('--agent','doubao','--skill',name).status,0);
    const custom=join(home,'custom root');
    assert.equal(run('--target-dir',custom,'--skill','all').status,0);
    assert.ok(existsSync(join(custom,name,'agents','openai.yaml')));
    for (const path of ['SKILL.md','LICENSE','bin/douyin2md','install.sh','pyproject.toml','scripts/dy_tomd.py','douyin2md/cli.py','config.example.json','docs/configuration.md']) {
      assert.deepEqual(readFileSync(join(custom,'douyin2md',path)),readFileSync(join('skills','douyin2md',path)));
    }
    assert.equal(run('--agent','hermes','--skill','douyin2md').status,0);
    assert.ok(existsSync(join(home,'.hermes','skills','douyin2md','bin','douyin2md')));
  } finally { rmSync(home,{recursive:true,force:true}); }
});
