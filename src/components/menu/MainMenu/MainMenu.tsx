import { Button } from "@/components/common/Button";
import styles from "./MainMenu.module.css";

interface MainMenuProps {
  /** 是否有保存的游戏进度 */
  hasSavedGame?: boolean;
  /** 总完成关卡数 */
  totalCompleted?: number;
  /** 总游玩时间（秒） */
  totalPlayTime?: number;
  /** 开始新游戏回调 */
  onStartGame: () => void;
  /** 继续游戏回调 */
  onContinueGame?: () => void;
  /** 选择关卡回调 */
  onSelectLevel: () => void;
  /** 设置回调 */
  onSettings: () => void;
}

export function MainMenu({
  hasSavedGame = false,
  totalCompleted = 0,
  totalPlayTime = 0,
  onStartGame,
  onContinueGame,
  onSelectLevel,
  onSettings,
}: MainMenuProps) {
  const formatPlayTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}小时${minutes}分钟`;
    }
    return `${minutes}分钟`;
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        {/* Logo 区域 */}
        <header className={styles.header}>
          <h1 className={styles.logo}>NONOGRAM</h1>
          <p className={styles.subtitle}>数织·绘图方块</p>
        </header>

        {/* 统计信息 */}
        <div className={styles.stats}>
          <div className={styles.statItem}>
            <span className={styles.statValue}>{totalCompleted}</span>
            <span className={styles.statLabel}>已完成</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statValue}>
              {formatPlayTime(totalPlayTime)}
            </span>
            <span className={styles.statLabel}>总时长</span>
          </div>
        </div>

        {/* 菜单按钮 */}
        <nav className={styles.menu}>
          {hasSavedGame && onContinueGame && (
            <Button onClick={onContinueGame} size="large">
              继续游戏
            </Button>
          )}
          <Button
            onClick={onStartGame}
            variant={hasSavedGame ? "secondary" : "primary"}
            size="large"
          >
            新游戏
          </Button>
          <Button onClick={onSelectLevel} variant="secondary" size="large">
            选择关卡
          </Button>
          <Button onClick={onSettings} variant="secondary" size="large">
            设置
          </Button>
        </nav>

        {/* 版权信息 */}
        <footer className={styles.footer}>
          <p>© 2025 Nonogram Game</p>
          <p className={styles.version}>v1.0.0</p>
        </footer>
      </div>
    </div>
  );
}
