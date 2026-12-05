# Changelog

## 1.0.0 — 2026-12-05

首个版本。

- 新增技能 `ppt-de-ai`（显示名「ppt-去ai味」）：五条 PPT 反 AI 味规则的可执行排版系统。
- 五份参考文件：`anti-slop.md`、`editorial-layout.md`、`visual-system.md`、`page-archetypes.md`、`review-checklist.md`。
- 零运行期依赖：自带 frontmatter 解析，不依赖 `yaml` 包。
- 与 `ppt-maker` 插件协作：强制 `rect`、禁用 `shadow`、纯色 `fill`、`ppt_check → ppt_render → 打分` 流程。
