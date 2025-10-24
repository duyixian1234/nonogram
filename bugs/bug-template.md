# Bug #YYYYMMDD-HH: [简短标题]

## 📌 基本信息

- **Bug ID**: bug-YYYYMMDD-HH
- **发现时间**: YYYY-MM-DD HH:MM
- **报告人**: [姓名/AI Agent]
- **严重程度**: 🔴 Critical / 🟠 High / 🟡 Medium / 🟢 Low
- **状态**: 🚧 Open / 🔍 In Progress / ✅ Fixed / ⛔ Closed
- **影响版本**: v0.x.x
- **修复版本**: v0.x.x (修复后填写)
- **所属模块**: [游戏逻辑/UI 组件/数据存储/性能/兼容性]

## 🐛 Bug 描述

### 问题现象

[清晰、详细地描述 Bug 的表现，包括错误信息、异常行为等]

### 复现步骤

1. 打开页面/执行操作 A
2. 点击按钮/输入数据 B
3. 观察到问题 C
4. ...

### 期望行为

[描述按照正常逻辑应该发生什么]

### 实际行为

[描述实际发生了什么，与期望的差异]

### 复现频率

- [ ] 每次都能复现 (100%)
- [ ] 经常出现 (>50%)
- [ ] 偶尔出现 (<50%)
- [ ] 只出现一次

### 环境信息

- **浏览器**: Chrome 120 / Firefox 119 / Safari 17 / Edge 120
- **操作系统**: Windows 11 / macOS 14 / iOS 17 / Android 13
- **设备**: Desktop / Tablet / Mobile
- **屏幕尺寸**: 1920×1080 / 768×1024 / 375×667
- **网络**: WiFi / 4G / 5G

## 🔍 技术分析

### 根本原因

[深入分析 Bug 的技术原因，如逻辑错误、边界条件、竞态条件等]

### 涉及文件

- `src/components/xxx/xxx.tsx` (第 X 行)
- `src/utils/xxx.ts` (第 Y 行)
- `src/hooks/xxx.ts` (第 Z 行)

### 问题代码片段

```typescript
// 问题代码 (修复前)
function problematicFunction() {
  // 这里有问题的逻辑
  const result = someOperation();
  return result;
}
```

### 调用栈 (如有)

```
Error: ...
  at Component.render (Component.tsx:42)
  at ...
```

### 相关日志

```
Console Error: ...
Console Warning: ...
```

## 🔧 修复方案

### 解决方案说明

[详细描述如何修复这个 Bug，包括技术方案和实现思路]

### 修改内容

#### 文件 1: `src/xxx/xxx.tsx`

```typescript
// 修复后的代码
function fixedFunction() {
  // 修复后的逻辑
  const result = improvedOperation();
  // 添加边界检查
  if (!result) {
    return defaultValue;
  }
  return result;
}
```

#### 文件 2: `src/xxx/xxx.ts`

```typescript
// 其他需要修改的代码
```

### 测试验证

- [ ] 单元测试通过 (`pnpm test`)
- [ ] E2E 测试通过 (`pnpm test:e2e`)
- [ ] 手动测试验证修复
- [ ] 回归测试（确保没有引入新问题）
- [ ] 代码规范检查 (`pnpm lint`)
- [ ] 测试覆盖率达标 (`pnpm test:coverage`)

### 新增测试用例

```typescript
// tests/unit/xxx.test.ts
describe("Bug #YYYYMMDD-HH 修复验证", () => {
  test("应该正确处理边界情况", () => {
    // 测试用例
    expect(fixedFunction(edgeCase)).toBe(expectedResult);
  });
});
```

## 📊 影响评估

### 功能影响

- [ ] 游戏核心逻辑
- [ ] UI 交互
- [ ] 数据存储
- [ ] 关卡系统
- [ ] 设置功能
- [ ] 其他: ****\_\_\_\_****

### 影响范围

- **受影响用户**: [所有用户/特定浏览器用户/特定设备用户]
- **影响关卡**: [所有关卡/特定难度/特定关卡]
- **数据影响**: [是否影响已保存数据]

### 性能影响

- **修复前**: [描述性能问题]
- **修复后**: [描述性能改善]

### 兼容性影响

- **浏览器**: [列出受影响的浏览器及版本]
- **设备**: [列出受影响的设备类型]

## 🛡️ 预防措施

### 为什么会发生

[反思这个 Bug 产生的根本原因]

- [ ] 需求理解不清
- [ ] 边界条件未考虑
- [ ] 缺少单元测试
- [ ] 缺少 E2E 测试
- [ ] 代码审查不充分
- [ ] 文档不完善
- [ ] 其他: ****\_\_\_\_****

### 如何预防

[列出具体的预防措施，避免类似问题再次发生]

1. **代码层面**:

   - 添加输入验证
   - 添加边界检查
   - 改进错误处理

2. **测试层面**:

   - 补充单元测试用例
   - 补充 E2E 测试场景
   - 增加边界条件测试

3. **流程层面**:
   - 代码审查清单
   - 测试用例审查
   - 文档更新

### 需要添加的测试

- [ ] 边界条件测试: [描述]
- [ ] 异常场景测试: [描述]
- [ ] 性能测试: [描述]
- [ ] 兼容性测试: [描述]

## 🔗 相关资源

- **相关 Issue**: #123 (如有)
- **相关 PR**: #456 (如有)
- **参考文档**: [链接]
- **相关 Bug**:
  - bug-YYYYMMDD-XX-xxx.md (相似问题)
  - bug-YYYYMMDD-YY-yyy.md (关联问题)
- **外部资源**:
  - Stack Overflow: [链接]
  - GitHub Issue: [链接]

## 📸 截图/视频

### Bug 重现截图

[贴上截图或录屏链接]

### 修复后截图

[贴上修复后的对比截图]

## 📝 备注

### 讨论记录

[记录讨论过程中的重要观点和决策]

### 其他说明

[其他需要说明的信息]

### 待办事项

- [ ] 代码实现
- [ ] 测试编写
- [ ] 文档更新
- [ ] 代码审查
- [ ] 部署验证

---

**创建时间**: YYYY-MM-DD HH:MM  
**最后更新**: YYYY-MM-DD HH:MM  
**负责人**: [姓名]
