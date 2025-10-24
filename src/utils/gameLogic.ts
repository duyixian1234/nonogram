import type { CellState, Hint } from "@/types";

/**
 * 从一行/列的解决方案计算提示数字
 * @param line 解决方案行/列 (1=填充, 0=空白)
 * @returns 提示数字数组
 *
 * @example
 * calculateHints([1, 1, 0, 1, 1, 1]) // [2, 3]
 * calculateHints([0, 0, 0, 0, 0]) // [0]
 * calculateHints([1, 1, 1, 1, 1]) // [5]
 */
export function calculateHints(line: number[]): Hint {
  const hints: number[] = [];
  let count = 0;

  for (const cell of line) {
    if (cell === 1) {
      count++;
    } else if (count > 0) {
      hints.push(count);
      count = 0;
    }
  }

  // 添加最后一组
  if (count > 0) {
    hints.push(count);
  }

  // 如果没有填充格子，返回 [0]
  return hints.length > 0 ? hints : [0];
}

/**
 * 验证玩家的一行/列是否与解决方案匹配
 * @param playerLine 玩家填充的行/列
 * @param solutionLine 正确答案行/列
 * @returns 是否完全匹配
 */
export function validateLine(
  playerLine: CellState[],
  solutionLine: number[]
): boolean {
  if (playerLine.length !== solutionLine.length) {
    return false;
  }

  for (let i = 0; i < playerLine.length; i++) {
    const playerCell = playerLine[i];
    const solutionCell = solutionLine[i];

    // 只检查填充的格子，空白和标记都视为未填充
    const playerFilled = playerCell === "filled";
    const shouldBeFilled = solutionCell === 1;

    if (playerFilled !== shouldBeFilled) {
      return false;
    }
  }

  return true;
}

/**
 * 检查整个游戏是否完成
 * @param grid 当前游戏网格
 * @param solution 正确答案矩阵
 * @returns 是否完成
 */
export function checkCompletion(
  grid: CellState[][],
  solution: number[][]
): boolean {
  if (grid.length !== solution.length) {
    return false;
  }

  for (let row = 0; row < grid.length; row++) {
    if (!validateLine(grid[row], solution[row])) {
      return false;
    }
  }

  return true;
}

/**
 * 计算游戏完成百分比
 * @param grid 当前游戏网格
 * @param solution 正确答案矩阵
 * @returns 完成百分比 (0-100)
 */
export function calculateProgress(
  grid: CellState[][],
  solution: number[][]
): number {
  if (grid.length === 0 || solution.length === 0) {
    return 0;
  }

  let correctCells = 0;
  let totalCells = 0;

  for (let row = 0; row < solution.length; row++) {
    for (let col = 0; col < solution[row].length; col++) {
      totalCells++;

      const playerCell = grid[row]?.[col] ?? "empty";
      const solutionCell = solution[row][col];

      const playerFilled = playerCell === "filled";
      const shouldBeFilled = solutionCell === 1;

      if (playerFilled === shouldBeFilled) {
        correctCells++;
      }
    }
  }

  return totalCells > 0 ? Math.round((correctCells / totalCells) * 100) : 0;
}

/**
 * 获取网格的某一列
 * @param grid 游戏网格
 * @param colIndex 列索引
 * @returns 该列的所有单元格
 */
export function getColumn<T>(grid: T[][], colIndex: number): T[] {
  return grid.map((row) => row[colIndex]);
}

/**
 * 检查某一行是否完成
 * @param grid 当前游戏网格
 * @param solution 正确答案矩阵
 * @param rowIndex 行索引
 * @returns 该行是否完成
 */
export function isRowComplete(
  grid: CellState[][],
  solution: number[][],
  rowIndex: number
): boolean {
  if (rowIndex < 0 || rowIndex >= grid.length) {
    return false;
  }
  return validateLine(grid[rowIndex], solution[rowIndex]);
}

/**
 * 检查某一列是否完成
 * @param grid 当前游戏网格
 * @param solution 正确答案矩阵
 * @param colIndex 列索引
 * @returns 该列是否完成
 */
export function isColumnComplete(
  grid: CellState[][],
  solution: number[][],
  colIndex: number
): boolean {
  if (colIndex < 0 || colIndex >= (grid[0]?.length ?? 0)) {
    return false;
  }

  const playerColumn = getColumn(grid, colIndex);
  const solutionColumn = getColumn(solution, colIndex);

  return validateLine(playerColumn, solutionColumn);
}

/**
 * 创建空白网格
 * @param size 网格尺寸
 * @returns 空白网格矩阵
 */
export function createEmptyGrid(size: number): CellState[][] {
  return Array.from({ length: size }, () =>
    Array.from({ length: size }, () => "empty" as CellState)
  );
}

/**
 * 深拷贝网格
 * @param grid 原始网格
 * @returns 拷贝的网格
 */
export function cloneGrid(grid: CellState[][]): CellState[][] {
  return grid.map((row) => [...row]);
}

/**
 * 检查单个格子是否标记错误
 * @param cellState 当前格子状态
 * @param solutionCell 正确答案 (1=填充, 0=空白)
 * @returns 是否标记错误
 */
export function isCellError(
  cellState: CellState,
  solutionCell: number
): boolean {
  // filled 格子应该在答案中是 1
  if (cellState === "filled" && solutionCell !== 1) {
    return true;
  }
  // marked 格子应该在答案中是 0
  if (cellState === "marked" && solutionCell !== 0) {
    return true;
  }
  return false;
}
