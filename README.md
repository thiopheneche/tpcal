# Texas Hold'em Equity Calculator

德州扑克胜率与 Outs 计算器 — 基于蒙特卡罗模拟的专业级工具。

## 功能特性

- **蒙特卡罗模拟**：5,000 - 100,000 次随机发牌，实时计算各家胜/平/权益率
- **Outs 精准计算**：Flop/Turn 阶段自动识别落后玩家可反超的 outs 及概率
- **Web Worker 后台计算**：9 人场大量计算不阻塞 UI，丝滑交互
- **高效牌型评估**：位运算 + 频次分析的 7-card 直接评估器
- **专业深色 UI**：GTO 软件风格，可视化选牌面板

## 技术栈

- Vite + React 18
- Tailwind CSS 3
- Web Worker (ES Module)
- 位运算牌型评估器

## 快速开始

```bash
npm install
npm run dev
```

浏览器打开 `http://localhost:5173`

## 使用方法

1. 选择在场人数（2-9 人）
2. 点击卡槽选择各玩家底牌和公共牌
3. 点击"⚡ 计算胜率"开始蒙特卡罗模拟
4. 查看胜率、平局率、权益率和 Outs 分析
