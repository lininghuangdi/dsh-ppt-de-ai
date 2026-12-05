# ppt-去ai味 · dsh-ppt-de-ai

A DeepSeek Harness skill plugin that strips the "AI look" out of presentations and rebuilds them with editorial design discipline.

它把五条 PPT 反 AI 味规则（见下）变成一套可执行的排版系统：**禁止装饰性元素，用留白、对齐、字号、细线建立层级；按每页叙事目的独立设计版式。**

## 五条规则

| # | 规则 |
|---|---|
| 1 | 禁止侧边强调色卡片、圆角矩形容器、重复网格卡片、悬浮阴影；用留白/对齐/字号/0.5pt 分割线建立层级 |
| 2 | 禁止 AI Slop：无意义渐变、发光、玻璃拟态、装饰几何、胶囊标签、泛滥线性图标；视觉元素必须承担信息功能 |
| 3 | Editorial Design 排版：非对称构图、统一基线网格、张力字号对比、有意识负空间；避免机械居中与平均分布 |
| 4 | 克制的视觉系统：1 主色 + 1 强调色 + 中性色，字体家族 ≤ 2；不随意加颜色、字重、装饰 |
| 5 | 按每页叙事目的独立设计版式，建立焦点与阅读动线；禁止"标题+副标题+三栏卡片+底部总结"模板 |

## 安装

需要 DeepSeek Harness ≥ 0.1.0（`dsh.skills` 服务可用）。

```bash
# 从本仓库目录安装到 desktop profile
dsh plugin --profile desktop add /path/to/dsh-ppt-de-ai

# 之后新会话中生效，技能名 ppt-de-ai
```

手动方式（不推荐）：把目录放进 `~/.dsh/profiles/<profile>/node_modules/dsh-ppt-de-ai`，并在该 profile 的 `package.json` 的 `dsh.profile.bundles` 中加入 `"dsh-ppt-de-ai"`。手写配置容易与插件管理器的状态不一致，优先用 `dsh plugin add`。

## 使用

加载技能即可：

```
/skill ppt-de-ai
```

或直接说「做一套没有 AI 味的 PPT」「这个 deck 太模板了，重构一下」。技能会自动加载 `ppt-maker` 的 `ppt_*` 工具链（如果已安装），并强制走 `create → edit → ppt_check → ppt_render → 打分` 的流程。

## 技能内容

| 文件 | 内容 |
|---|---|
| `skills/ppt-de-ai/SKILL.md` | 规则、禁令表、视觉 token、六步排法、落地与自检 |
| `references/anti-slop.md` | AI 味的成因、3 个 10 秒识别法、禁令完整清单、替换方案库 |
| `references/editorial-layout.md` | 画布/12 列网格/基线、1.5× 字号阶梯、非对称构图、动线、留白分级 |
| `references/visual-system.md` | 五步配色、四套色板、对比度公式、字体配对、图表与图片规则 |
| `references/page-archetypes.md` | 8 种版式原型 + 选型矩阵 |
| `references/review-checklist.md` | 逐页 9 项 / 整套 7 项 / AI 味扫描 10 项 + 打分与返工顺序 |

## 设计原则（为什么这样做）

AI 生成的幻灯片默认解决「如何分块」，而不是「如何论证」。分块语法（卡片、圆角、阴影、图标）在十年里已经和「模板、外包、无人读过」绑定。所以去 AI 味不是换一套更好看的装饰，而是把判断权交回内容：**什么最重要，就让它最大、最黑、最靠前；什么不重要，就让它小、灰、退后。**没有第三种手段。

## License

[MIT](./LICENSE)
