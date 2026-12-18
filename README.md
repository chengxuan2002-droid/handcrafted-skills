# Handcrafted Skills

个人原创 Agent Skills 仓库。以标准 SKILL.md 为核心，同一份技能在不同 Agent 中复用。

## 技能目录

| Skill | 版本 | 用途 |
|---|---|---|
| [douyin2md](skills/douyin2md/SKILL.md) | 2.1.0 | 将抖音或本地音视频转为 Markdown 逐字稿与总结；支持视频号元数据降级 |
| [sdd-technical-solution](skills/sdd-technical-solution/SKILL.md) | 1.1.0 | 基于项目需求与外部实践编写技术方案，覆盖不同软件形态和 SDD 工作流 |

[技术方案模板](examples/TechnicalSolution.template.md) · [完整示例](examples/TechnicalSolution.example.md)

## 一键安装

需要 Git、Node.js 20+ 和 npm。以下示例锁定当前仓库发布版本，以便复现安装。私有仓库需先配置 GitHub 读取权限。首次安装会通过 npm 下载此仓库，运行仓库中的安装程序。执行前可审阅源文件 install.mjs。

```bash
npx --yes --package=github:chengxuan2002-droid/handcrafted-skills#v0.2.0 handcrafted-skills --agent codex --skill sdd-technical-solution
```

同时安装到 Codex、Claude Code 及 OpenCode：

```bash
npx --yes --package=github:chengxuan2002-droid/handcrafted-skills#v0.2.0 handcrafted-skills --agent codex --agent claude-code --agent opencode --skill sdd-technical-solution
```

将 `--skill` 的值换成 `all` 可安装仓库全部技能。重复 `--agent` 支持指定多个 Agent。加 `--dry-run` 只显示目标路径；`--list` 列出技能与适配器。不同内容的已安装技能不会被覆盖，升级前先备份或移走旧目录，再执行新版本命令。相同内容重复执行不会写入。

### Agent 适配

默认写入用户级技能目录，可通过 `--target-dir <path>` 使用经确认的自定义目录或项目级目录（与 --agent 二选一）。

| Agent | --agent | 默认路径 / 说明 |
|---|---|---|
| Codex | codex | ~/.agents/skills |
| Claude Code | claude-code | ~/.claude/skills |
| WorkBuddy | workbuddy | ~/.workbuddy/skills（部分版本支持，若不识别则走应用上传） |
| OpenCode | opencode | ~/.config/opencode/skills（优先 XDG_CONFIG_HOME） |
| Google Antigravity IDE | antigravity | ~/.gemini/antigravity/skills |
| Antigravity CLI | antigravity-cli | ~/.agents/skills |
| OpenClaw | openclaw | ~/.openclaw/skills（支持 OPENCLAW_STATE_DIR） |
| Hermes Agent | hermes | ~/.hermes/skills（支持 HERMES_HOME） |
| Pi | pi | ~/.pi/agent/skills（支持 PI_CODING_AGENT_DIR） |
| 豆包工作任务 | 暂无 | 下载单个 Skill ZIP，按客户端技能上传入口导入 |

本安装程序只复制技能文件，不安装 Agent，不修改客户端配置，也不自动授权工具。打开新的 Agent 会话后检查技能是否被发现。WorkBuddy 与豆包的版本和界面存在差异，未验证实际客户端载入。其他自定义目录也可使用 `--target-dir`，前提是 Agent 支持扫描该目录。

### 使用通用 skills CLI

有 Node.js 22.20+ 时，也可使用 Vercel 的 skills CLI。它维护着更广泛的 Agent 适配表：

```bash
npx skills add chengxuan2002-droid/handcrafted-skills --skill sdd-technical-solution -a codex -a claude-code -g -y
```

按其当前文档选择其他 Agent 名称（如 opencode、antigravity、openclaw、hermes-agent、pi）。WorkBuddy 和豆包不保证受该 CLI 支持。该命令获取仓库默认分支的内容，固定版本时优先使用上述仓库自带安装程序。

## Clone / 下载 ZIP / 离线安装

```bash
git clone https://github.com/chengxuan2002-droid/handcrafted-skills.git
cd handcrafted-skills
node install.mjs --agent codex --skill sdd-technical-solution
```

也可通过 GitHub Code → Download ZIP 下载整个仓库。解压后进入仓库根目录执行同一 node 命令，无需 npm 依赖或再次联网。若仅需要单个技能，在 Releases 下载对应 ZIP；也可以手动将完整的技能目录复制到上表的技能目录。WorkBuddy、豆包客户端支持上传时，尝试导入该单技能包。

## douyin2md

来源：[原独立仓库](https://github.com/chengxuan2002-droid/douyin2md)，导入基线 [802b3456](https://github.com/chengxuan2002-droid/douyin2md/tree/802b3456f0e0b155639e88ec9b83f1525dcc78c3)。保留全部跟踪文件、原 MIT 许可和版本记录，仅将 SKILL.md 描述中的尖括号占位符替换为文字以兼容 Codex 校验。此处为可独立安装的完整快照，后续同步更新需核对原仓库版本。

```bash
npx --yes --package=github:chengxuan2002-droid/handcrafted-skills#v0.2.0 handcrafted-skills --agent codex --skill douyin2md
```

通用安装器仅部署技能文件，不安装 Python、ffmpeg、浏览器、ASR 模型或复制登录凭证。首次使用前，进入安装后的技能目录，按 [原项目说明](skills/douyin2md/README.md) 配置运行环境：

```bash
cd ~/.agents/skills/douyin2md
bash bin/douyin2md doctor
# 使用自己的 Python 虚拟环境安装所需依赖
python3 -m pip install -e '.[all]'
python3 -m playwright install chromium  # 需要浏览器采集时
```

其他 Agent 将路径换为对应安装目录。模型与 API 等配置按 [配置文档](skills/douyin2md/docs/configuration.md) 处理。原始 install.sh 也保留，但建议使用统一安装器部署，避免覆盖现有技能。豆包及 WorkBuddy 可以导入单技能 ZIP，但实际执行 Python、FFmpeg 或浏览器脚本仍取决于客户端的本地工具能力。

## 调用示例

在 Agent 中指定 sdd-technical-solution，让它读取项目的外部实践与业务目标材料，识别软件形态、编写 TechnicalSolution.md，并适配项目实际 SDD 工具。

## 维护约定

- 每个技能放在 skills/<name>/，目录名与 SKILL.md 的 name 一致。
- 共享模板和示例放 examples/；技能运行必须依赖的资源放技能自身目录。
- 新增技能后自动出现在 --list，不需要修改安装器。
- 使用 `npm test` 验证安装器，提交前检查 SKILL.md 结构及引用。版本发布用 Git 标签和 GitHub Releases，单技能压缩包用于导入。
- 仓库不包含原始项目附件、用户业务材料或凭证。公开可见性不代表授予额外再分发许可，后续许可由作者决定。

## 兼容性参考

- [Agent Skills](https://agentskills.io/)
- [Vercel skills CLI 支持列表](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)
- [Codex Skills](https://developers.openai.com/codex/skills/)
- [Claude Code Skills](https://code.claude.com/docs/en/skills)
- [OpenCode Skills](https://opencode.ai/docs/skills/)
- [Antigravity Skills](https://antigravity.google/docs/skills)
- [OpenClaw Skills](https://docs.openclaw.ai/tools/skills)
- [Hermes Skills](https://hermesagent.com/docs/user-guide/features/skills)
- [WorkBuddy 技能管理](https://wb.tencentbuddy.com/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market)
