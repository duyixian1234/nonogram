# 🎮 Nonogram - 数织游戏

一个使用 React 19 + TypeScript + Vite 开发的现代化数织（Nonogram/Picross）网页游戏。

![Status](https://img.shields.io/badge/status-Phase%202完成-success)
![Tests](https://img.shields.io/badge/tests-82%2F82-brightgreen)
![Coverage](https://img.shields.io/badge/coverage-93.93%25-brightgreen)
![React](https://img.shields.io/badge/React-19.1.1-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-blue)

## ✨ 特性

- 🎯 **完整游戏逻辑** - 基于数学推理的益智游戏
- 🎨 **像素艺术风格** - 复古又现代的视觉设计
- ⚡ **流畅体验** - React 19 + Vite 极速构建
- 📱 **响应式设计** - 支持桌面和移动设备
- 💾 **进度保存** - LocalStorage 自动保存
- ⏱️ **计时器** - 精确记录游戏用时
- ↩️ **撤销/重做** - 完整的历史记录管理
- 🎮 **关卡系统** - 10 个精心设计的关卡（目标 128）
- 🎯 **错误检测** - 实时检测错误标记

## 🚀 快速开始

### 安装依赖

```bash
pnpm install
```

### 开发模式

```bash
pnpm dev
```

访问 http://localhost:5173

### 运行测试

```bash
# 单元测试
pnpm test

# 单元测试 UI
pnpm test:ui

# 测试覆盖率
pnpm test:coverage

# E2E 测试
pnpm test:e2e
```

### 构建生产版本

```bash
pnpm build
pnpm preview
```

## 🎮 如何游玩

1. **目标**: 根据行列的数字提示，找出隐藏的图案
2. **操作**:
   - 左键点击：填充格子
   - 右键点击：标记格子（X）
3. **提示**: 数字表示该行/列中连续填充格子的数量
4. **完成**: 所有格子正确填充后，游戏完成！

### 示例

```
  2 1
2 ■■□
1 □■□
```

第一行提示 "2"，表示有 2 个连续的填充格子  
第一列提示 "2 1"，表示先有 2 个连续填充，然后有 1 个填充

## 📁 项目结构

```
nonogram/
├── src/
│   ├── components/        # React 组件
│   │   ├── common/       # Button 等通用组件
│   │   └── game/         # Cell, GameBoard, GamePage 等游戏组件
│   ├── hooks/            # useGameState, useTimer 等自定义 Hooks
│   ├── contexts/         # SettingsContext, GameDataContext
│   ├── utils/            # gameLogic, storage 等工具函数
│   ├── data/             # 关卡数据
│   └── types/            # TypeScript 类型定义
├── tests/
│   ├── unit/             # 单元测试
│   └── e2e/              # E2E 测试
└── PRD.md                # 产品需求文档
```

## 🧪 测试

项目包含完整的测试覆盖：

- **单元测试**: Vitest + React Testing Library
  - 游戏逻辑测试 (gameLogic): 36/36 通过 ✅
  - 游戏状态测试 (gameReducer): 36/36 通过 ✅
  - Hooks 测试 (useGameState): 10/10 通过 ✅
  - **总计**: 82 个测试全部通过 ✅
  - **覆盖率**: 93.93% (Statements), 89.38% (Branches), 94.44% (Functions)
- **E2E 测试**: Playwright
  - 跨浏览器测试（Chrome, Firefox, Safari）
  - 移动端模拟测试
  - 完整游戏流程测试

## 💻 技术栈

- **前端框架**: React 19.1.1
- **语言**: TypeScript 5.9.3
- **构建工具**: Vite (rolldown-vite 7.1.14)
- **编译器**: SWC
- **测试**: Vitest 4.0.2 + Playwright 1.56.1
- **样式**: CSS Modules
- **状态管理**: React Hooks (useReducer + Context API)
- **代码规范**: ESLint 9.36.0

## 📦 已实现的功能

### 游戏玩法

- ✅ 完整的游戏逻辑和验证
- ✅ 左键填充、右键标记
- ✅ 行列提示数字显示
- ✅ 完成行列高亮
- ✅ 游戏完成检测
- ✅ 错误检测和游戏失败提示
- ✅ 批量操作支持

### 用户交互

- ✅ 撤销/重做操作（完整历史记录）
- ✅ 重置关卡
- ✅ 暂停/继续游戏
- ✅ 精确计时器（分:秒显示）
- ✅ 关卡切换（上一关/下一关）
- ✅ 完成和失败弹窗

### UI/UX

- ✅ 像素艺术风格设计
- ✅ 流畅动画效果
- ✅ 响应式布局
- ✅ 方形棋盘保持
- ✅ 暂停遮罩层
- ✅ 桌面和移动端支持

### 技术特性

- ✅ TypeScript 类型安全
- ✅ CSS Modules 样式隔离
- ✅ 组件化架构
- ✅ useReducer 状态管理
- ✅ 自定义 Hooks (useGameState, useTimer, useLocalStorage)
- ✅ LocalStorage 持久化（设计完成）
- ✅ 高测试覆盖率（93.93%）
- ✅ Context API（GameDataContext, SettingsContext）

## 📝 关卡列表

当前可玩关卡（5×5 简单难度）：

1. ❤️ 心形
2. 😊 笑脸
3. 🏠 小房子
4. 🌲 树
5. ⬆️ 箭头
6. ➕ 十字
7. ⛵ 小船
8. ☕ 杯子
9. 💎 钻石
10. � 鱼

## 🗺️ 路线图

### Phase 1: 基础框架 ✅ 已完成

- [x] 项目搭建和配置
- [x] 测试环境搭建（Vitest + Playwright）
- [x] TypeScript 类型系统
- [x] 核心游戏逻辑实现
- [x] 本地存储工具
- [x] 第一批关卡数据（10 个）

### Phase 2: 核心游戏功能 ✅ 已完成

- [x] 游戏状态管理（gameReducer）
- [x] 自定义 Hooks（useGameState, useTimer）
- [x] UI 组件库
  - [x] Cell（单元格）
  - [x] GameBoard（游戏棋盘）
  - [x] HintNumbers（提示数字）
  - [x] Timer（计时器）
  - [x] Button（按钮）
  - [x] GamePage（游戏页面）
- [x] 完整的游戏体验
- [x] 高测试覆盖率（93.93%）
- [x] Bug 修复

### Phase 3: 菜单和关卡系统 🚧 进行中

- [ ] 主菜单界面
- [ ] 关卡选择界面
- [ ] 设置界面
- [ ] 进度保存系统
- [ ] 关卡解锁逻辑
- [ ] 添加 22 个简单关卡（完成 32 个 5×5）
- [ ] 32 个中等关卡（10×10）
- [ ] 32 个困难关卡（15×15）
- [ ] 32 个专家关卡（20×20）

### Phase 4: 用户体验优化

- [ ] 音效系统
- [ ] 更多动画效果
- [ ] 深色主题支持
- [ ] 最佳成绩记录
- [ ] 统计数据展示

### Phase 5: 高级功能

- [ ] 每日挑战
- [ ] 成就系统
- [ ] 自定义关卡编辑器
- [ ] 关卡分享功能

## 🤝 贡献

欢迎贡献代码、报告问题或提出建议！

## 📄 许可证

MIT License

## 🙏 致谢

- 游戏灵感来自经典的 Picross/Nonogram 游戏
- 使用 React 19 的最新特性
- 基于 Vite 的极速构建体验

---

**开发状态**: 🟢 活跃开发中  
**最后更新**: 2025 年 10 月 24 日
