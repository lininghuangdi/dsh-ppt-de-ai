# ppt-去ai味

一个 DeepSeek Harness 技能插件：去掉演示文稿里的「AI 味」，用编辑设计（Editorial Design）的方法重建版式。

## 它做什么

把下面五条规则变成一套可执行的排版系统，而不是一句口号：

1. 禁止侧边强调色卡片、圆角矩形容器、重复网格卡片、悬浮阴影。
2. 禁止 AI Slop：渐变、发光、玻璃拟态、装饰几何、胶囊标签、泛滥图标。
3. 编辑设计：非对称构图、统一基线网格、张力字号对比、有意留白。
4. 克制系统：1 主色 + 1 强调色 + 中性色，字体 ≤ 2。
5. 按叙事目的逐页设计版式，禁止「标题 + 三栏卡片 + 底部总结」模板。

## 安装

```bash
dsh plugin --profile desktop add /path/to/dsh-ppt-de-ai
```

新会话中用 `/skill ppt-de-ai` 加载，或直接说「做一套没有 AI 味的 PPT」。

## 技能结构

- `skills/ppt-de-ai/SKILL.md` — 主入口：规则、禁令、token、六步排法、自检
- `references/anti-slop.md` — 识别法与禁令全清单、替换方案库
- `references/editorial-layout.md` — 网格、字号阶梯、构图、动线、留白
- `references/visual-system.md` — 配色、对比度、字体、图表、图片
- `references/page-archetypes.md` — 8 种版式原型
- `references/review-checklist.md` — 验收清单与打分表

## 许可证

MIT
