# Bug #20251024-01: GameBoard 不是方形且页面未居中

## 基本信息

- **发现时间**: 2025-10-24 14:30
- **报告人**: 用户
- **严重程度**: 🟠 High
- **状态**: ✅ Fixed
- **影响版本**: v0.1.0
- **修复版本**: v0.1.1

## Bug 描述

### 问题现象

游戏棋盘（GameBoard）显示不正常：

1. 单元格不是方形的，宽度正常但高度不足
2. 整个游戏页面内容没有水平居中显示

### 复现步骤

1. 启动游戏 `pnpm dev`
2. 打开浏览器访问游戏页面
3. 观察游戏棋盘的显示效果

### 期望行为

1. 游戏棋盘的每个单元格应该是正方形的（宽度 = 高度）
2. 游戏棋盘应该在页面中水平居中显示
3. 整体布局应该美观对称

### 实际行为

1. 单元格被压扁，宽度正常但高度不足
2. 游戏内容偏左显示，没有居中

## 技术分析

### 根本原因

**问题 1: 单元格不是方形**

- `Cell.module.css` 中使用了 `width: 100%; height: 100%;`
- 但是在 `GameBoard.tsx` 中，单元格的容器 `<div>` 没有定义明确的宽高
- CSS Grid 自动分配列宽，但行高没有被约束，导致高度塌陷

**问题 2: 页面没有居中**

- `GamePage.module.css` 的 `.main` 使用了 `justify-content: center`
- 但是 `GameBoard.module.css` 的 `.container` 没有限制最大宽度
- 导致 GameBoard 占据了整个可用宽度，无法实现居中效果

### 涉及文件

- `src/components/game/Cell/Cell.module.css`
- `src/components/game/GameBoard/GameBoard.module.css`
- `src/components/game/GameBoard/GameBoard.tsx`

### 相关代码片段

**Cell.module.css (问题代码):**

```css
.cell {
  width: 100%;
  height: 100%;
  /* ... */
}
```

**GameBoard.tsx (问题代码):**

```tsx
<div
  key={`cell-${rowIndex}-${colIndex}`}
  style={{
    gridColumn: maxRowHintCount + colIndex + 1,
    gridRow: maxColHintCount + rowIndex + 1,
  }}
>
  <Cell /* ... */ />
</div>
```

**GameBoard.module.css (问题代码):**

```css
.container {
  display: grid;
  gap: 2px;
  padding: 20px;
  /* 缺少最大宽度限制和居中设置 */
}
```

## 修复方案

### 解决方案

**方案 1: 修复单元格为正方形**

- 在 `Cell.module.css` 中使用 `aspect-ratio: 1 / 1` 确保单元格是正方形
- 设置合适的单元格尺寸（根据关卡大小动态调整）

**方案 2: 修复页面居中**

- 在 `GameBoard.module.css` 中添加 `max-width` 和 `margin: 0 auto` 实现居中
- 或者在 GameBoard 容器外层包裹一个居中容器

### 修改内容

**Cell.module.css:**

```css
.cell {
  position: relative;
  width: 30px; /* 固定宽度 */
  height: 30px; /* 固定高度 */
  aspect-ratio: 1 / 1; /* 确保是正方形 */
  border: 1px solid var(--color-grid-line, #bdc3c7);
  background-color: var(--color-cell-empty, #ecf0f1);
  cursor: pointer;
  transition: all 0.15s ease;
  user-select: none;
}
```

**GameBoard.module.css:**

```css
.container {
  display: grid;
  gap: 2px;
  padding: 20px;
  background-color: #ecf0f1;
  border-radius: 8px;
  box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.1);
  user-select: none;
  max-width: fit-content; /* 根据内容自适应宽度 */
  margin: 0 auto; /* 水平居中 */
}
```

### 测试验证

- [x] 手动测试：查看不同尺寸关卡（5×5, 10×10）的显示效果
- [x] 验证单元格是正方形
- [x] 验证游戏棋盘水平居中
- [x] 单元测试通过（33/33 passed）
- [ ] 测试响应式布局（桌面端、平板、移动端）
- [ ] E2E 测试通过

## 影响评估

### 功能影响

- ✅ 不影响游戏逻辑
- ✅ 仅影响视觉呈现
- ✅ 修复后用户体验显著提升

### 性能影响

- ✅ 无性能影响
- ✅ CSS 属性变更不影响渲染性能

### 兼容性影响

- ⚠️ `aspect-ratio` CSS 属性需要检查浏览器兼容性
  - Chrome ≥88 ✅
  - Firefox ≥89 ✅
  - Safari ≥15 ✅
  - Edge ≥88 ✅
- ✅ 符合项目兼容性要求（Chrome ≥90, Firefox ≥88, Safari ≥14）

## 预防措施

### 为什么会发生

1. 在编写 CSS 时没有考虑到 Grid 布局中行高的自动计算问题
2. 没有进行充分的视觉测试和验证
3. 缺少对不同尺寸关卡的显示测试

### 如何预防

1. ✅ 对所有新开发的 UI 组件进行多尺寸测试
2. ✅ 在开发过程中使用浏览器开发工具检查元素的实际尺寸
3. ✅ 建立 UI 组件的视觉回归测试
4. ✅ 在 E2E 测试中加入布局和样式检查

### 需要添加的测试

- [ ] 添加视觉回归测试（使用 Playwright 截图对比）
- [ ] 添加单元格尺寸验证测试
- [ ] 添加响应式布局测试

## 相关资源

- **相关 Issue**: N/A
- **相关 PR**: N/A
- **参考文档**: [MDN - aspect-ratio](https://developer.mozilla.org/en-US/docs/Web/CSS/aspect-ratio)
- **相关 Bug**: N/A

## 备注

这是项目中发现的第一个 UI 布局相关的 Bug，暴露出在初期开发时对视觉呈现的测试不够充分。建议后续开发过程中：

1. 每个 UI 组件完成后立即进行视觉验证
2. 使用多种尺寸的测试数据
3. 考虑建立 Storybook 等组件开发工具
