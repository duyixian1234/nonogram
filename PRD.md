# Nonogram 数织游戏 - 产品需求文档 (PRD)

**版本**: 1.0  
**日期**: 2025 年 10 月 24 日  
**项目类型**: 纯前端网页游戏

---

## 1. 产品概述

### 1.1 产品定位

Nonogram（数织/绘图方块）是一款经典的逻辑益智游戏，玩家根据行列的数字提示，在网格中填充正确的格子，最终显示出隐藏的图案。本项目旨在打造一款面向休闲玩家的网页版数织游戏，提供流畅的游戏体验和精美的像素艺术风格。

### 1.2 目标用户

- **休闲玩家**：寻求轻松愉快的益智游戏体验
- **年龄范围**：12 岁以上
- **游戏时长**：单次游戏 5-30 分钟
- **技能水平**：新手到进阶玩家

### 1.3 核心价值

- ✅ 无需注册，打开即玩
- ✅ 纯前端实现，无需联网（首次加载后）
- ✅ 渐进式难度，适合各水平玩家
- ✅ 像素艺术风格，视觉效果清爽
- ✅ 支持桌面和移动设备

### 1.4 技术栈

- **前端框架**: React 19.1.1 + TypeScript
- **构建工具**: Vite (rolldown-vite)
- **编译器**: SWC
- **代码规范**: ESLint
- **单元测试**: Jest + React Testing Library
- **E2E 测试**: Playwright
- **状态管理**: React Hooks (useState, useReducer, useContext)
- **样式方案**: CSS Modules / Styled Components
- **数据持久化**: LocalStorage

---

## 2. 功能需求

### 2.1 关卡系统 [P0 - 必须有]

#### 2.1.1 预制关卡

- **总关卡数**: 128 个
- **难度分级**:
  - 🟢 简单 (5×5): 32 关 - 关卡 1-32
  - 🟡 中等 (10×10): 32 关 - 关卡 33-64
  - 🟠 困难 (15×15): 32 关 - 关卡 65-96
  - 🔴 专家 (20×20): 32 关 - 关卡 97-128

#### 2.1.2 关卡数据结构

```typescript
interface Level {
  id: number; // 关卡ID (1-128)
  size: 5 | 10 | 15 | 20; // 网格尺寸
  difficulty: "easy" | "medium" | "hard" | "expert";
  solution: number[][]; // 正确答案 (1=填充, 0=空白)
  name?: string; // 关卡名称（可选）
  category?: string; // 图案类别：动物、植物、物品等
}
```

#### 2.1.3 关卡解锁机制

- **顺序解锁**: 完成当前关卡后解锁下一关卡
- **首次游戏**: 关卡 1 默认解锁
- **跳关策略**: 允许跳过困难关卡（每个难度等级可跳过最多 3 关）

### 2.2 游戏玩法 [P0 - 必须有]

#### 2.2.1 基础操作

- **填充格子**:
  - 桌面：左键点击填充，再次点击取消
  - 移动：单指点击切换状态
- **标记格子** (X 标记):
  - 桌面：右键点击标记，再次点击取消
  - 移动：长按格子标记
- **连续填充/标记**:
  - 桌面：按住鼠标拖动
  - 移动：滑动操作

#### 2.2.2 提示数字

- **行提示**: 显示在每行左侧
- **列提示**: 显示在每列上方
- **已完成提示**: 当一行/列完全正确时，提示数字变灰或划线
- **格式**: 多个连续段用空格分隔，如 "3 1 2"

#### 2.2.3 游戏模式

- **标准模式** (默认):
  - 无时间限制
  - 无错误提示
  - 完成后显示用时
- **辅助模式** (可选开关):
  - 自动检测错误（错误格子高亮）
  - 完成行列提示变色

### 2.3 辅助功能 [P0 - 必须有]

#### 2.3.1 撤销/重做

- **撤销**: 恢复上一步操作
- **重做**: 重新执行撤销的操作
- **历史记录**: 保存最近 50 步操作

#### 2.3.2 重置关卡

- **清空画布**: 清除当前所有填充和标记
- **确认提示**: 防止误操作

#### 2.3.3 暂停/继续

- **暂停**: 隐藏游戏画面，停止计时
- **继续**: 恢复游戏

### 2.4 计时与记录 [P1 - 应该有]

#### 2.4.1 计时器

- 显示当前关卡用时（分:秒）
- 暂停时停止计时
- 完成后记录最终用时

#### 2.4.2 成绩记录

- 保存每关最佳用时
- 保存每关完成次数
- 显示总通关进度（已完成/总数）

### 2.5 用户界面 [P0 - 必须有]

#### 2.5.1 主菜单界面

- **继续游戏**: 继续最后一次未完成的关卡
- **选择关卡**: 进入关卡选择界面
- **设置**: 打开设置面板
- **游戏说明**: 显示游戏规则和操作指南

#### 2.5.2 关卡选择界面

- **关卡网格**: 以卡片形式展示所有关卡
- **关卡状态**:
  - 🔒 未解锁（灰色）
  - ⭐ 已完成（显示星级或勾选）
  - 🎯 进行中（显示进度百分比）
  - 🆕 已解锁（高亮显示）
- **难度筛选**: 按难度过滤关卡
- **搜索功能**: 输入关卡编号快速定位

#### 2.5.3 游戏界面

```
┌─────────────────────────────────────┐
│  [返回] Nonogram  关卡 #42  [设置] │
│                                     │
│         3 1 2 4 1  ← 列提示          │
│       ┌─┬─┬─┬─┬─┐                   │
│   3 1 │ │■│ │■│■│ ← 行提示          │
│     2 │ │■│■│ │ │                   │
│   1 2 │■│ │ │■│■│                   │
│   ... └─┴─┴─┴─┴─┘                   │
│                                     │
│  ⏱ 05:23  [↶撤销] [↷重做] [🔄重置]  │
└─────────────────────────────────────┘
```

#### 2.5.4 完成界面

- 显示完成动画（像素烟花效果）
- 展示最终图案
- 显示用时和最佳记录
- 按钮：[下一关] [重玩] [返回]

### 2.6 视觉设计 [P0 - 必须有]

#### 2.6.1 像素艺术风格

- **整体风格**: 8-bit/16-bit 像素风格
- **色彩方案**:
  - 主色调：深蓝色 (#2C3E50)
  - 强调色：青色 (#3498DB)
  - 填充色：深灰 (#34495E)
  - 标记色：红色 (#E74C3C)
  - 背景色：浅灰 (#ECF0F1)

#### 2.6.2 动画效果

- **简约原则**: 所有动画时长 ≤ 300ms
- **填充动画**: 格子填充时轻微缩放 (scale: 0.9 → 1)
- **标记动画**: X 标记旋转出现
- **完成动画**: 行/列完成时短暂闪烁
- **关卡完成**: 像素粒子动画（简化版）
- **过渡动画**: 页面切换淡入淡出

#### 2.6.3 响应式设计

- **桌面端** (≥1024px):
  - 游戏区居中显示
  - 最大网格尺寸：600px × 600px
  - 侧边栏显示统计信息
- **平板端** (768px - 1023px):
  - 游戏区占满宽度
  - 控制按钮在底部
- **移动端** (<768px):
  - 全屏游戏体验
  - 提示数字缩小
  - 手势优化

### 2.7 设置选项 [P1 - 应该有]

- ⚙️ **游戏设置**:
  - 辅助模式开关（错误高亮）
  - 完成行列提示样式
  - 网格线粗细
- 🎨 **显示设置**:
  - 主题切换（浅色/深色）
  - 色盲模式（调整颜色方案）
- 🔊 **音效设置**:
  - 音效开关
  - 音量调节
- 💾 **数据管理**:
  - 导出游戏进度
  - 导入游戏进度
  - 重置所有数据（需二次确认）

### 2.8 数据持久化 [P0 - 必须有]

使用 LocalStorage 保存以下数据：

```typescript
interface GameData {
  // 关卡进度
  levelProgress: {
    [levelId: number]: {
      completed: boolean;
      bestTime: number; // 秒
      playCount: number;
      currentState?: {
        // 未完成关卡的当前状态
        grid: CellState[][];
        history: Action[];
        elapsedTime: number;
      };
    };
  };

  // 用户设置
  settings: {
    assistMode: boolean;
    theme: "light" | "dark";
    soundEnabled: boolean;
    soundVolume: number;
  };

  // 游戏统计
  statistics: {
    totalPlayTime: number;
    totalCompleted: number;
    lastPlayedLevel: number;
    lastPlayedDate: string;
  };
}
```

---

## 3. 技术架构

### 3.1 项目结构

```
nonogram/
├── src/
│   ├── components/           # React 组件
│   │   ├── common/          # 通用组件
│   │   │   ├── Button/
│   │   │   ├── Modal/
│   │   │   └── IconButton/
│   │   ├── game/            # 游戏组件
│   │   │   ├── GameBoard/
│   │   │   ├── Cell/
│   │   │   ├── HintNumbers/
│   │   │   ├── ControlPanel/
│   │   │   └── Timer/
│   │   ├── menu/            # 菜单组件
│   │   │   ├── MainMenu/
│   │   │   ├── LevelSelector/
│   │   │   └── Settings/
│   │   └── layout/          # 布局组件
│   │       ├── Header/
│   │       └── Container/
│   │
│   ├── hooks/               # 自定义 Hooks
│   │   ├── useGameState.ts
│   │   ├── useHistory.ts
│   │   ├── useTimer.ts
│   │   ├── useLocalStorage.ts
│   │   └── useSound.ts
│   │
│   ├── contexts/            # React Context
│   │   ├── GameContext.tsx
│   │   └── SettingsContext.tsx
│   │
│   ├── utils/               # 工具函数
│   │   ├── gameLogic.ts    # 游戏逻辑验证
│   │   ├── levelGenerator.ts  # 关卡数据生成
│   │   ├── storage.ts      # LocalStorage 封装
│   │   └── helpers.ts      # 辅助函数
│   │
│   ├── data/                # 静态数据
│   │   └── levels/         # 关卡数据
│   │       ├── easy.ts
│   │       ├── medium.ts
│   │       ├── hard.ts
│   │       └── expert.ts
│   │
│   ├── types/               # TypeScript 类型定义
│   │   ├── game.types.ts
│   │   ├── level.types.ts
│   │   └── storage.types.ts
│   │
│   ├── styles/              # 样式文件
│   │   ├── global.css
│   │   ├── variables.css   # CSS 变量
│   │   └── animations.css  # 动画定义
│   │
│   ├── assets/              # 静态资源
│   │   ├── sounds/         # 音效文件
│   │   └── icons/          # 图标资源
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── tests/                   # 测试文件
│   ├── unit/               # 单元测试
│   │   ├── utils/
│   │   ├── hooks/
│   │   └── components/
│   └── e2e/                # E2E 测试
│       ├── gameplay.spec.ts
│       ├── navigation.spec.ts
│       └── storage.spec.ts
│
├── public/
├── package.json
├── vite.config.ts
├── tsconfig.json
├── jest.config.js          # Jest 配置
├── playwright.config.ts    # Playwright 配置
└── PRD.md                  # 本文档
```

### 3.2 核心模块设计

#### 3.2.1 游戏状态管理

```typescript
// 使用 useReducer 管理游戏状态
type CellState = "empty" | "filled" | "marked";

interface GameState {
  level: Level;
  grid: CellState[][];
  history: Action[];
  historyIndex: number;
  isCompleted: boolean;
  startTime: number;
  elapsedTime: number;
  isPaused: boolean;
}

type Action =
  | { type: "TOGGLE_CELL"; row: number; col: number; state: CellState }
  | { type: "UNDO" }
  | { type: "REDO" }
  | { type: "RESET" }
  | { type: "PAUSE" }
  | { type: "RESUME" }
  | { type: "COMPLETE" };
```

#### 3.2.2 游戏逻辑核心函数

```typescript
// utils/gameLogic.ts

// 计算行/列的提示数字
export function calculateHints(line: number[]): number[];

// 验证行/列是否正确
export function validateLine(
  playerLine: CellState[],
  solutionLine: number[]
): boolean;

// 检查游戏是否完成
export function checkCompletion(
  grid: CellState[][],
  solution: number[][]
): boolean;

// 计算完成百分比
export function calculateProgress(
  grid: CellState[][],
  solution: number[][]
): number;
```

#### 3.2.3 关卡数据生成策略

关卡数据将手工设计或通过算法生成，存储为静态 JSON 数据：

```typescript
// data/levels/easy.ts
export const easyLevels: Level[] = [
  {
    id: 1,
    size: 5,
    difficulty: "easy",
    name: "笑脸",
    category: "表情",
    solution: [
      [0, 1, 0, 1, 0],
      [0, 1, 0, 1, 0],
      [0, 0, 0, 0, 0],
      [1, 0, 0, 0, 1],
      [0, 1, 1, 1, 0],
    ],
  },
  // ... 更多关卡
];
```

### 3.3 性能优化

- **React.memo**: 优化组件重渲染
- **useMemo/useCallback**: 缓存计算结果和函数
- **虚拟滚动**: 关卡选择界面使用虚拟列表
- **懒加载**: 关卡数据按难度分组懒加载
- **Web Workers**: 大型谜题验证放入 Worker

---

## 4. 测试策略

### 4.1 单元测试 (Jest + React Testing Library)

**目标覆盖率**: ≥ 80%

#### 4.1.1 工具函数测试

```typescript
// tests/unit/utils/gameLogic.test.ts
describe("gameLogic", () => {
  test("calculateHints 正确计算提示", () => {
    expect(calculateHints([1, 1, 0, 1, 1, 1])).toEqual([2, 3]);
  });

  test("validateLine 验证行正确性", () => {
    // 测试用例...
  });

  test("checkCompletion 检测游戏完成", () => {
    // 测试用例...
  });
});
```

#### 4.1.2 Hooks 测试

```typescript
// tests/unit/hooks/useGameState.test.ts
describe("useGameState", () => {
  test("切换格子状态", () => {
    // 测试用例...
  });

  test("撤销/重做功能", () => {
    // 测试用例...
  });
});
```

#### 4.1.3 组件测试

```typescript
// tests/unit/components/Cell.test.tsx
describe("Cell", () => {
  test("点击切换状态", () => {
    // 测试用例...
  });

  test("正确渲染不同状态", () => {
    // 测试用例...
  });
});
```

### 4.2 E2E 测试 (Playwright)

#### 4.2.1 核心流程测试

```typescript
// tests/e2e/gameplay.spec.ts
test("完整游戏流程", async ({ page }) => {
  await page.goto("/");

  // 选择关卡
  await page.click('[data-testid="level-1"]');

  // 填充格子
  // ...

  // 验证完成
  await expect(page.locator(".completion-modal")).toBeVisible();
});
```

#### 4.2.2 跨浏览器测试

- Chrome
- Firefox
- Safari
- Edge

#### 4.2.3 响应式测试

- Desktop (1920×1080)
- Tablet (768×1024)
- Mobile (375×667)

### 4.3 测试配置

#### Jest 配置

```javascript
// jest.config.js
export default {
  preset: "ts-jest",
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/tests/setup.ts"],
  moduleNameMapper: {
    "\\.(css|less|scss)$": "identity-obj-proxy",
  },
  collectCoverageFrom: [
    "src/**/*.{ts,tsx}",
    "!src/main.tsx",
    "!src/**/*.types.ts",
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};
```

#### Playwright 配置

```typescript
// playwright.config.ts
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",
  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    { name: "Mobile Chrome", use: { ...devices["Pixel 5"] } },
    { name: "Mobile Safari", use: { ...devices["iPhone 12"] } },
  ],
  webServer: {
    command: "pnpm dev",
    url: "http://localhost:5173",
    reuseExistingServer: !process.env.CI,
  },
});
```

---

## 5. 开发计划

### 5.1 里程碑

#### 🎯 Phase 1: 基础框架 (Week 1-2)

- ✅ 项目搭建和配置
- ✅ 测试环境配置 (Jest + Playwright)
- ✅ 基础组件开发
- ✅ 游戏逻辑核心函数
- ✅ 类型定义

#### 🎯 Phase 2: 核心功能 (Week 3-4)

- ✅ 游戏画板实现
- ✅ 关卡数据结构
- ✅ 游戏状态管理
- ✅ 撤销/重做功能
- ✅ 基础 UI 界面

#### 🎯 Phase 3: 关卡系统 (Week 5-6)

- ✅ 生成/设计 128 个关卡
- ✅ 关卡选择界面
- ✅ 关卡解锁逻辑
- ✅ 进度保存/加载

#### 🎯 Phase 4: 用户体验 (Week 7-8)

- ✅ 像素艺术风格实现
- ✅ 动画效果
- ✅ 响应式设计
- ✅ 音效集成
- ✅ 设置面板

#### 🎯 Phase 5: 测试与优化 (Week 9-10)

- ✅ 单元测试编写（覆盖率 ≥80%）
- ✅ E2E 测试编写
- ✅ 性能优化
- ✅ 跨浏览器测试
- ✅ Bug 修复

#### 🎯 Phase 6: 发布准备 (Week 11-12)

- ✅ 代码审查和重构
- ✅ 文档完善
- ✅ 构建优化
- ✅ 部署配置
- ✅ Beta 测试

### 5.2 优先级分级

- **P0 (必须有)**: MVP 核心功能，没有就无法发布
- **P1 (应该有)**: 重要功能，提升用户体验
- **P2 (可以有)**: 锦上添花的功能
- **P3 (未来)**: 后续版本考虑

---

## 6. 性能指标

### 6.1 加载性能

- **首屏加载**: < 2s (3G 网络)
- **资源大小**:
  - 初始 JS bundle < 200KB (gzipped)
  - 总资源大小 < 500KB
- **可交互时间** (TTI): < 3s

### 6.2 运行性能

- **帧率**: ≥ 60 FPS
- **操作响应**: < 100ms
- **内存占用**: < 100MB

### 6.3 兼容性

- **浏览器支持**:
  - Chrome ≥ 90
  - Firefox ≥ 88
  - Safari ≥ 14
  - Edge ≥ 90
- **移动设备**:
  - iOS ≥ 14
  - Android ≥ 8

---

## 7. 风险评估

### 7.1 技术风险

- **关卡设计工作量**: 手动设计 128 个关卡需要大量时间
  - **缓解方案**: 使用算法生成关卡 + 人工筛选优化
- **移动端性能**: 大尺寸谜题在低端设备可能卡顿
  - **缓解方案**: 虚拟化渲染、降低动画复杂度

### 7.2 用户体验风险

- **难度曲线**: 玩家可能觉得难度提升太快或太慢
  - **缓解方案**: Beta 测试收集反馈，调整关卡顺序

### 7.3 浏览器兼容性

- **LocalStorage 限制**: 某些浏览器隐私模式限制存储
  - **缓解方案**: 提示用户、提供导出功能

---

## 8. 未来扩展 (V2.0+)

### 8.1 可能的功能 [P3]

- 🎨 **自定义主题**: 用户上传自己的配色方案
- 📊 **详细统计**: 图表展示游戏数据
- 🏆 **成就系统**: 解锁成就徽章
- 📱 **PWA 支持**: 安装到桌面、离线使用
- 🌐 **多语言**: 英语、日语等
- 🎵 **背景音乐**: 可选的轻松背景音乐
- 🖼️ **关卡编辑器**: 用户创建和分享关卡（需后端支持）
- 👥 **社交功能**: 排行榜、好友对战（需后端支持）

---

## 9. 附录

### 9.1 游戏规则说明

Nonogram 是一种逻辑谜题游戏，玩家需要根据网格边缘的数字提示，推断出哪些格子应该填充，最终显示出隐藏的图案。

**规则**:

1. 每个数字表示该行/列中连续填充格子的数量
2. 多个数字之间至少有一个空格子分隔
3. 数字的顺序对应填充块的顺序
4. 使用逻辑推理，不需要猜测

**示例**:

```
提示 "3 1" 表示:
- 有一组3个连续的填充格子
- 然后至少1个空格
- 然后1个填充格子

在 5 格的行中，可能是: ■■■ □ ■
```

### 9.2 参考资源

- **设计灵感**: Picross, Nonograms Katana
- **关卡生成**: Nonogram 算法研究
- **像素艺术**: Lospec, Pixel Joint

### 9.3 术语表

- **Nonogram**: 数织、绘图方块、Picross
- **Cell**: 格子、单元格
- **Hint**: 提示数字
- **Fill**: 填充格子
- **Mark**: 标记格子（X）

---

## 10. 文档变更记录

| 版本 | 日期       | 修改内容 | 作者 |
| ---- | ---------- | -------- | ---- |
| 1.0  | 2025-10-24 | 初始版本 | -    |

---

**文档状态**: ✅ 已批准  
**下一步**: 开始 Phase 1 开发
