# AI Agents 开发指南

## 项目概述

**项目名称**: Nonogram 数织游戏  
**项目类型**: 纯前端网页游戏  
**技术栈**: React 19.1.1 + TypeScript + Vite + Vitest + Playwright

## 核心配置

### 开发环境

- **构建工具**: Vite (rolldown-vite 7.1.14)
- **编译器**: SWC (@vitejs/plugin-react-swc)
- **TypeScript**: 5.9.3
- **包管理器**: pnpm

### 测试配置

- **单元测试**: Vitest 4.0.2 + React Testing Library
- **E2E 测试**: Playwright 1.56.1
- **覆盖率要求**: ≥80% (lines, functions, branches, statements)
- **测试环境**: jsdom

### 项目脚本

```bash
pnpm dev              # 开发服务器
pnpm build            # 构建生产版本
pnpm lint             # 代码检查
pnpm test             # 运行单元测试
pnpm test:coverage    # 测试覆盖率
pnpm test:e2e         # E2E 测试
```

## 项目结构

```
src/
├── components/       # React 组件
│   ├── common/      # 通用组件 (Button)
│   ├── game/        # 游戏组件 (Cell, GameBoard, HintNumbers, Timer)
│   ├── menu/        # 菜单组件
│   └── layout/      # 布局组件
├── hooks/           # 自定义 Hooks (useGameState, useTimer)
├── contexts/        # React Context (GameDataContext, SettingsContext)
├── utils/           # 工具函数 (gameLogic, storage)
├── data/            # 静态数据
│   └── levels/      # 关卡数据 (easy.ts, medium.ts, hard.ts, expert.ts)
├── types/           # TypeScript 类型定义
│   ├── game.types.ts      # 游戏状态类型
│   ├── level.types.ts     # 关卡类型
│   └── storage.types.ts   # 存储类型
└── assets/          # 静态资源

tests/
├── unit/            # 单元测试
│   ├── components/
│   ├── hooks/
│   └── utils/
└── e2e/             # E2E 测试
```

## 核心类型系统

### 游戏类型 (`game.types.ts`)

- `CellState`: "empty" | "filled" | "marked"
- `GameState`: 游戏状态（包含关卡、网格、历史记录、时间等）
- `GameAction`: 游戏操作类型（TOGGLE_CELL, UNDO, REDO, RESET, PAUSE, RESUME, COMPLETE）
- `Hint`: 提示数字数组
- `GameSettings`: 游戏设置

### 关卡类型 (`level.types.ts`)

- `Level`: 关卡数据结构（id, size, difficulty, solution）
- `LevelProgress`: 关卡进度（完成状态、最佳时间、游玩次数）
- `LevelSaveState`: 关卡保存状态（当前网格、历史、已用时间）

### 存储类型 (`storage.types.ts`)

- `GameData`: 游戏数据（关卡进度、设置、统计信息）
- `UserSettings`: 用户设置（辅助模式、主题、音效等）
- `GameStatistics`: 游戏统计（总游玩时间、完成数、最后游玩等）

## 开发规范

### 代码风格

- **组件**: 使用函数式组件 + Hooks
- **样式**: CSS Modules (\*.module.css)
- **状态管理**: React Context + useReducer
- **类型**: 严格使用 TypeScript，避免 any
- **命名**:
  - 组件: PascalCase (GameBoard)
  - 函数: camelCase (calculateHints)
  - 常量: UPPER_SNAKE_CASE (STORAGE_KEYS)
  - 文件: kebab-case (game-logic.ts) 或 PascalCase (GameBoard.tsx)

### 文件组织

- 每个组件一个文件夹，包含：
  - `ComponentName.tsx` - 组件实现
  - `ComponentName.module.css` - 组件样式
  - `index.ts` - 导出入口
- 工具函数按功能模块分文件
- 所有类型定义集中在 `types/` 目录

### 测试要求

1. **单元测试**

   - 所有工具函数必须有单元测试
   - 所有自定义 Hooks 必须有测试
   - 覆盖率目标: ≥80%
   - 测试文件命名: `*.test.ts` 或 `*.test.tsx`

2. **组件测试**

   - 使用 React Testing Library
   - 测试用户交互和状态变化
   - 避免测试实现细节

3. **E2E 测试**
   - 测试核心游戏流程
   - 跨浏览器测试 (Chrome, Firefox, Safari)
   - 响应式测试 (Desktop, Tablet, Mobile)

## Bug 修复流程

### ⚠️ 重要规则：每个 Bug 必须创建单独的记录文档

当发现或修复 Bug 时，必须在 `bugs/` 目录下创建独立的 Bug 记录文档。

#### Bug 文档命名规范

```
bugs/bug-YYYYMMDD-HH-简短描述.md
```

示例: `bugs/bug-20251024-01-cell-click-not-working.md`

#### Bug 文档模板

```markdown
# Bug #YYYYMMDD-HH: [简短标题]

## 基本信息

- **发现时间**: 2025-10-24 14:30
- **报告人**: [姓名/AI Agent]
- **严重程度**: 🔴 Critical / 🟠 High / 🟡 Medium / 🟢 Low
- **状态**: 🚧 Open / 🔍 In Progress / ✅ Fixed / ⛔ Closed
- **影响版本**: v0.1.0
- **修复版本**: v0.1.1

## Bug 描述

### 问题现象

[详细描述 Bug 的表现]

### 复现步骤

1. 步骤 1
2. 步骤 2
3. 步骤 3

### 期望行为

[描述应该发生什么]

### 实际行为

[描述实际发生了什么]

## 技术分析

### 根本原因

[分析 Bug 的技术原因]

### 涉及文件

- `src/components/xxx.tsx`
- `src/utils/xxx.ts`

### 相关代码片段

\`\`\`typescript
// 问题代码
\`\`\`

## 修复方案

### 解决方案

[描述如何修复]

### 修改内容

\`\`\`typescript
// 修复后的代码
\`\`\`

### 测试验证

- [ ] 单元测试通过
- [ ] E2E 测试通过
- [ ] 手动测试通过
- [ ] 回归测试通过

## 影响评估

### 功能影响

[列出受影响的功能]

### 性能影响

[描述对性能的影响]

### 兼容性影响

[描述对浏览器/设备兼容性的影响]

## 预防措施

### 为什么会发生

[反思为什么会产生这个 Bug]

### 如何预防

[列出预防类似问题的措施]

### 需要添加的测试

- [ ] 测试用例 1
- [ ] 测试用例 2

## 相关资源

- **相关 Issue**: #123
- **相关 PR**: #456
- **参考文档**: [链接]
- **相关 Bug**: bug-20251023-05-xxx.md

## 备注

[其他需要说明的信息]
```

#### Bug 文档存放位置

```
bugs/
├── README.md           # Bug 跟踪索引
├── bug-20251024-01-cell-click-not-working.md
├── bug-20251024-02-hint-calculation-error.md
└── bug-20251025-01-timer-not-pausing.md
```

#### Bug 索引文件 (`bugs/README.md`)

```markdown
# Bug 跟踪索引

## 统计概览

- **总 Bug 数**: 15
- **待修复**: 3
- **修复中**: 2
- **已修复**: 10

## Bug 列表

| ID              | 标题             | 严重程度    | 状态           | 发现日期   | 修复日期   |
| --------------- | ---------------- | ----------- | -------------- | ---------- | ---------- |
| bug-20251024-01 | Cell 点击无响应  | 🔴 Critical | ✅ Fixed       | 2025-10-24 | 2025-10-24 |
| bug-20251024-02 | 提示数字计算错误 | 🟠 High     | 🔍 In Progress | 2025-10-24 | -          |
| bug-20251025-01 | 计时器暂停失效   | 🟡 Medium   | 🚧 Open        | 2025-10-25 | -          |

## 按严重程度分类

### 🔴 Critical (紧急)

- [bug-20251024-01](./bug-20251024-01-cell-click-not-working.md) - Cell 点击无响应 ✅

### 🟠 High (高优先级)

- [bug-20251024-02](./bug-20251024-02-hint-calculation-error.md) - 提示数字计算错误 🔍

### 🟡 Medium (中等)

- [bug-20251025-01](./bug-20251025-01-timer-not-pausing.md) - 计时器暂停失效 🚧

### 🟢 Low (低优先级)

- 无

## 按状态分类

### 🚧 Open (待修复)

- bug-20251025-01

### 🔍 In Progress (修复中)

- bug-20251024-02

### ✅ Fixed (已修复)

- bug-20251024-01
```

## 常用工具函数

### 游戏逻辑 (`utils/gameLogic.ts`)

```typescript
calculateHints(line: number[]): number[]
validateLine(playerLine: CellState[], solutionLine: number[]): boolean
checkCompletion(grid: CellState[][], solution: number[][]): boolean
calculateProgress(grid: CellState[][], solution: number[][]): number
isRowComplete(grid: CellState[][], solution: number[][], rowIndex: number): boolean
isColumnComplete(grid: CellState[][], solution: number[][], colIndex: number): boolean
createEmptyGrid(size: number): CellState[][]
cloneGrid(grid: CellState[][]): CellState[][]
```

### 存储工具 (`utils/storage.ts`)

```typescript
loadGameData(): GameData | null
saveGameData(data: Partial<GameData>): void
exportGameData(): string
importGameData(jsonString: string): boolean
clearGameData(): void
```

## 关卡数据格式

```typescript
{
  id: 1,
  size: 5 | 10 | 15 | 20,
  difficulty: "easy" | "medium" | "hard" | "expert",
  solution: number[][], // 1=填充, 0=空白
  name: "心形",
  category: "符号"
}
```

## 开发注意事项

### 性能优化

- 使用 `React.memo` 优化组件重渲染
- 使用 `useMemo` / `useCallback` 缓存计算结果
- 大型网格 (15×15, 20×20) 注意渲染性能

### 浏览器兼容性

- 支持 Chrome ≥90, Firefox ≥88, Safari ≥14, Edge ≥90
- 测试 iOS ≥14, Android ≥8

### 响应式设计

- 桌面端 (≥1024px): 最大网格 600×600px
- 平板端 (768-1023px): 网格占满宽度
- 移动端 (<768px): 全屏体验

### LocalStorage 限制

- 总容量约 5-10MB
- 实现导出/导入功能作为备份
- 优雅处理存储失败情况

## AI Agent 工作流程

### 1. 理解需求

- 仔细阅读 PRD.md 和 PROGRESS.md
- 明确当前开发阶段和优先级
- 理解现有代码结构

### 2. 开发前准备

- 检查相关类型定义
- 查看现有测试用例
- 确认依赖的工具函数

### 3. 编码实现

- 遵循项目代码规范
- 使用现有的类型系统
- 保持代码简洁可读

### 4. 测试编写

- 单元测试覆盖核心逻辑
- 组件测试覆盖用户交互
- E2E 测试覆盖关键流程

### 5. 代码审查

- 运行 `pnpm lint` 检查代码规范
- 运行 `pnpm test` 确保测试通过
- 运行 `pnpm test:coverage` 检查覆盖率

### 6. Bug 修复流程

- ⚠️ **创建 Bug 文档**: 在 `bugs/` 目录下创建独立的 Bug 记录
- **填写完整信息**: 使用模板填写 Bug 的所有相关信息
- **更新索引**: 在 `bugs/README.md` 中添加 Bug 记录
- **修复验证**: 添加测试用例防止回归
- **更新状态**: 修复后更新 Bug 文档的状态和修复信息

### 7. 文档更新

- 更新 PROGRESS.md 记录进度
- 更新 README.md (如有需要)
- 添加必要的代码注释

## 参考资源

- **PRD**: `PRD.md` - 完整的产品需求文档
- **进度**: `PROGRESS.md` - 当前开发进度
- **配置**: `vite.config.ts`, `vitest.config.ts`, `playwright.config.ts`
- **类型**: `src/types/` - 完整的类型定义
- **测试**: `tests/unit/utils/gameLogic.test.ts` - 测试示例

## 常见问题

### Q: 如何添加新的关卡？

A: 在 `src/data/levels/` 对应难度文件中添加关卡对象，遵循 `Level` 类型定义。

### Q: 如何调试组件？

A: 使用 `pnpm dev` 启动开发服务器，使用浏览器开发工具调试。

### Q: 测试覆盖率不达标怎么办？

A: 运行 `pnpm test:coverage` 查看未覆盖的代码，补充测试用例。

### Q: 发现 Bug 后应该怎么做？

A: ⚠️ **必须先创建 Bug 记录文档**，使用模板在 `bugs/` 目录下创建独立文档，然后再进行修复。

### Q: 如何确保跨浏览器兼容？

A: 运行 `pnpm test:e2e` 进行跨浏览器测试。

---

**文档版本**: 1.0  
**最后更新**: 2025-10-24  
**维护者**: AI Agents Team
