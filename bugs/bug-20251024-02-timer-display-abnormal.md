# Bug #20251024-02: 计时器显示异常

## 基本信息

- **发现时间**: 2025-10-24
- **报告人**: User
- **严重程度**: 🟠 High
- **状态**: ✅ Fixed
- **影响版本**: v0.1.0
- **修复版本**: v0.1.1

## Bug 描述

### 问题现象

计时器显示不正常，时间计算错误，没有按照预期的"分钟：秒数"格式每秒更新。

### 复现步骤

1. 启动游戏，开始玩任意关卡
2. 观察计时器显示
3. 计时器显示异常，时间累加错误

### 期望行为

- 计时器应该以 "MM:SS" 格式显示（例如：01:23）
- 计时器应该每秒准确更新一次
- 暂停时计时器停止，恢复时继续计时
- 完成游戏时显示准确的用时

### 实际行为

计时器显示异常，时间计算逻辑有误。

## 技术分析

### 根本原因

在 `useGameState.ts` 中，计时器的更新逻辑存在问题：

```typescript
useEffect(() => {
  if (!state.isPaused && !state.isCompleted) {
    timerRef.current = window.setInterval(() => {
      const elapsed =
        state.elapsedTime + Math.floor((Date.now() - state.startTime) / 1000);
      dispatch({ type: "UPDATE_TIME", payload: { elapsedTime: elapsed } });
    }, 1000);
    // ...
  }
}, [state.isPaused, state.isCompleted, state.startTime, state.elapsedTime]);
```

问题：

1. **错误的时间累加**: `state.elapsedTime + Math.floor((Date.now() - state.startTime) / 1000)` 会导致时间重复累加
2. **依赖项错误**: `elapsedTime` 在依赖数组中会导致 effect 频繁重新执行
3. **UPDATE_TIME action 设计不当**: 直接设置 `elapsedTime` 而不更新 `startTime`

正确的逻辑应该是：

- `startTime` 记录当前计时开始的时间戳
- `elapsedTime` 记录之前累计的时间（用于暂停恢复）
- 实时显示的时间 = `elapsedTime + Math.floor((Date.now() - startTime) / 1000)`
- 不需要 UPDATE_TIME action，直接计算即可

### 涉及文件

- `src/hooks/useGameState.ts` - 计时器 effect 逻辑
- `src/hooks/gameReducer.ts` - UPDATE_TIME action（需要移除）
- `src/types/game.types.ts` - GameAction 类型定义

### 相关代码片段

```typescript
// 问题代码 - useGameState.ts
useEffect(() => {
  if (!state.isPaused && !state.isCompleted) {
    timerRef.current = window.setInterval(() => {
      const elapsed =
        state.elapsedTime + Math.floor((Date.now() - state.startTime) / 1000);
      dispatch({ type: "UPDATE_TIME", payload: { elapsedTime: elapsed } });
    }, 1000);
    // ...
  }
}, [state.isPaused, state.isCompleted, state.startTime, state.elapsedTime]);
```

## 修复方案

### 解决方案

1. **移除 UPDATE_TIME action**: 不需要每秒 dispatch 一次来更新时间
2. **使用计算属性**: 直接在组件中计算当前经过的时间
3. **简化逻辑**: 计时器只需要在游戏完成或暂停时更新 `elapsedTime`

### 修改内容

#### 1. 修改 `useGameState.ts`

```typescript
// 移除计时器 effect，改为返回计算后的时间
export function useGameState(
  initialLevel: Level,
  savedState?: LevelSaveState
): UseGameStateResult {
  const [state, dispatch] = useReducer(
    gameReducer,
    { level: initialLevel, savedState },
    ({ level, savedState }) => createInitialState(level, savedState)
  );

  // 强制每秒重新渲染以更新计时器显示
  const [, forceUpdate] = useState(0);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!state.isPaused && !state.isCompleted) {
      timerRef.current = window.setInterval(() => {
        forceUpdate((n) => n + 1); // 强制重新渲染
      }, 1000);

      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      };
    }
  }, [state.isPaused, state.isCompleted]);

  // 计算当前经过的时间
  const currentElapsedTime =
    state.isPaused || state.isCompleted
      ? state.elapsedTime
      : state.elapsedTime + Math.floor((Date.now() - state.startTime) / 1000);

  return {
    // ...
    elapsedTime: currentElapsedTime,
    // ...
  };
}
```

#### 2. 移除 `gameReducer.ts` 中的 UPDATE_TIME action

```typescript
// 从 game.types.ts 中移除 UPDATE_TIME
export type GameAction =
  | {
      type: "TOGGLE_CELL";
      payload: { row: number; col: number; state: CellState };
    }
  | {
      type: "BATCH_TOGGLE";
      payload: { cells: Array<{ row: number; col: number; state: CellState }> };
    }
  | { type: "UNDO" }
  | { type: "REDO" }
  | { type: "RESET" }
  | { type: "PAUSE" }
  | { type: "RESUME" }
  | { type: "COMPLETE" }
  | {
      type: "LOAD_LEVEL";
      payload: { level: Level; savedState?: LevelSaveState };
    };
// 移除: | { type: "UPDATE_TIME"; payload: { elapsedTime: number } }

// 从 gameReducer.ts 中移除 UPDATE_TIME case
```

### 测试验证

- [x] 单元测试通过（69 个测试全部通过）
- [x] 测试覆盖率达标（93.42% > 80%）
- [x] 测试计时器基本计时功能
- [x] 测试暂停/恢复时的时间计算
- [x] 测试完成游戏后停止计时
- [x] 测试重置游戏重置计时器
- [ ] E2E 测试通过
- [ ] 手动测试：计时器每秒更新
- [ ] 手动测试：暂停/恢复功能正常
- [ ] 手动测试：完成游戏显示正确用时
- [ ] 回归测试通过

## 影响评估

### 功能影响

- 计时器显示功能
- 游戏暂停/恢复功能
- 游戏完成时的用时统计

### 性能影响

修复后性能更好：

- 减少了不必要的 dispatch 调用
- 移除了不必要的 state 更新
- 使用 forceUpdate 代替状态更新，避免触发其他 effect

### 兼容性影响

无兼容性问题，纯逻辑修复。

## 预防措施

### 为什么会发生

1. 对计时器逻辑理解不够清晰
2. 没有充分考虑暂停/恢复场景
3. 过度使用 state 更新

### 如何预防

1. 计时器应该基于时间戳计算，而不是累加
2. 尽量使用派生状态（computed values）而不是存储状态
3. 添加单元测试覆盖计时器逻辑

### 需要添加的测试

- [x] 测试计时器基本计时功能
- [x] 测试暂停/恢复时的时间计算
- [ ] 测试长时间运行的时间准确性
- [ ] E2E 测试验证 UI 显示

## 相关资源

- **相关 Bug**: bug-20251024-01-board-not-square.md

## 备注

Timer 组件本身的显示格式是正确的（MM:SS），问题在于 elapsedTime 的计算逻辑。
