import { useState } from "react";
import type { UserSettings } from "@/types";
import { Button } from "@/components/common/Button";
import styles from "./Settings.module.css";

interface SettingsProps {
  /** 当前设置 */
  settings: UserSettings;
  /** 设置变更回调 */
  onSettingsChange: (settings: UserSettings) => void;
  /** 导出数据回调 */
  onExportData?: () => void;
  /** 导入数据回调 */
  onImportData?: () => void;
  /** 清除数据回调 */
  onClearData?: () => void;
  /** 返回回调 */
  onBack: () => void;
}

export function Settings({
  settings,
  onSettingsChange,
  onExportData,
  onImportData,
  onClearData,
  onBack,
}: SettingsProps) {
  const [localSettings, setLocalSettings] = useState<UserSettings>(settings);
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  const handleChange = <K extends keyof UserSettings>(
    key: K,
    value: UserSettings[K]
  ) => {
    const newSettings = { ...localSettings, [key]: value };
    setLocalSettings(newSettings);
    onSettingsChange(newSettings);
  };

  const handleClearData = () => {
    if (onClearData) {
      onClearData();
      setShowConfirmClear(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        {/* 头部 */}
        <header className={styles.header}>
          <Button onClick={onBack} size="small" variant="secondary">
            ← 返回
          </Button>
          <h1 className={styles.title}>设置</h1>
          <div style={{ width: "80px" }} />
        </header>

        {/* 设置选项 */}
        <div className={styles.settingsGrid}>
          {/* 游戏设置 */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>游戏设置</h2>

            <div className={styles.settingItem}>
              <div className={styles.settingLabel}>
                <span>辅助模式</span>
                <span className={styles.settingDesc}>自动检测错误并提示</span>
              </div>
              <label className={styles.switch}>
                <input
                  type="checkbox"
                  checked={localSettings.assistMode}
                  onChange={(e) => handleChange("assistMode", e.target.checked)}
                />
                <span className={styles.slider}></span>
              </label>
            </div>

            <div className={styles.settingItem}>
              <div className={styles.settingLabel}>
                <span>显示已完成提示</span>
                <span className={styles.settingDesc}>高亮已完成的行列提示</span>
              </div>
              <label className={styles.switch}>
                <input
                  type="checkbox"
                  checked={localSettings.showCompletedHints}
                  onChange={(e) =>
                    handleChange("showCompletedHints", e.target.checked)
                  }
                />
                <span className={styles.slider}></span>
              </label>
            </div>

            <div className={styles.settingItem}>
              <div className={styles.settingLabel}>
                <span>网格线粗细</span>
                <span className={styles.settingDesc}>调整网格线的粗细程度</span>
              </div>
              <div className={styles.segmentedControl}>
                {([1, 2, 3] as const).map((width) => (
                  <button
                    key={width}
                    className={`${styles.segmentButton} ${
                      localSettings.gridLineWidth === width ? styles.active : ""
                    }`}
                    onClick={() => handleChange("gridLineWidth", width)}
                  >
                    {width === 1 ? "细" : width === 2 ? "中" : "粗"}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* 外观设置 */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>外观</h2>

            <div className={styles.settingItem}>
              <div className={styles.settingLabel}>
                <span>主题</span>
                <span className={styles.settingDesc}>选择界面主题</span>
              </div>
              <div className={styles.segmentedControl}>
                {(["light", "dark"] as const).map((theme) => (
                  <button
                    key={theme}
                    className={`${styles.segmentButton} ${
                      localSettings.theme === theme ? styles.active : ""
                    }`}
                    onClick={() => handleChange("theme", theme)}
                  >
                    {theme === "light" ? "☀️ 浅色" : "🌙 深色"}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* 音效设置 */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>音效</h2>

            <div className={styles.settingItem}>
              <div className={styles.settingLabel}>
                <span>音效开关</span>
                <span className={styles.settingDesc}>开启或关闭音效</span>
              </div>
              <label className={styles.switch}>
                <input
                  type="checkbox"
                  checked={localSettings.soundEnabled}
                  onChange={(e) =>
                    handleChange("soundEnabled", e.target.checked)
                  }
                />
                <span className={styles.slider}></span>
              </label>
            </div>

            {localSettings.soundEnabled && (
              <div className={styles.settingItem}>
                <div className={styles.settingLabel}>
                  <span>音量</span>
                  <span className={styles.settingDesc}>
                    调整音效音量 ({Math.round(localSettings.soundVolume * 100)}
                    %)
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={localSettings.soundVolume}
                  onChange={(e) =>
                    handleChange("soundVolume", parseFloat(e.target.value))
                  }
                  className={styles.slider}
                />
              </div>
            )}
          </section>

          {/* 数据管理 */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>数据管理</h2>

            <div className={styles.dataActions}>
              {onExportData && (
                <Button onClick={onExportData} variant="secondary" size="small">
                  📥 导出数据
                </Button>
              )}
              {onImportData && (
                <Button onClick={onImportData} variant="secondary" size="small">
                  📤 导入数据
                </Button>
              )}
              {onClearData && (
                <Button
                  onClick={() => setShowConfirmClear(true)}
                  variant="secondary"
                  size="small"
                >
                  🗑️ 清除数据
                </Button>
              )}
            </div>
          </section>
        </div>

        {/* 版本信息 */}
        <footer className={styles.footer}>
          <p className={styles.version}>Nonogram v1.0.0</p>
          <p className={styles.copyright}>© 2025 Nonogram Game</p>
        </footer>
      </div>

      {/* 确认清除对话框 */}
      {showConfirmClear && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <h2>确认清除数据</h2>
            <p>此操作将清除所有游戏进度和设置，且无法恢复。确定要继续吗？</p>
            <div className={styles.modalButtons}>
              <Button onClick={() => setShowConfirmClear(false)}>取消</Button>
              <Button onClick={handleClearData} variant="secondary">
                确认清除
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
