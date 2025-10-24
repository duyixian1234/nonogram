import { useState, useEffect } from "react";
import type { Level } from "./types";
import { levels } from "./data/levels";
import { MainMenu, LevelSelector, Settings } from "./components/menu";
import { GamePage } from "./components/game/GamePage";
import { GameDataProvider, useGameData } from "./contexts/GameDataContext";
import { SettingsProvider } from "./contexts/SettingsContext";
import { useSettings } from "./contexts/SettingsContext";
import "./App.css";

type Page = "menu" | "levelSelect" | "settings" | "game";

function AppContent() {
  const [currentPage, setCurrentPage] = useState<Page>("menu");
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
  const { gameData, updateSettings, exportData, importData, clearAllData } =
    useGameData();
  const { settings } = useSettings();

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", settings.theme);
  }, [settings.theme]);

  const handleStartGame = () => {
    // 开始新游戏：选择第一个未完成的关卡
    const firstIncompleteLevel = levels.find(
      (level) => !gameData.levelProgress[level.id]?.completed
    );
    setSelectedLevel(firstIncompleteLevel || levels[0]);
    setCurrentPage("game");
  };

  const handleContinueGame = () => {
    // 继续上次游戏
    const lastPlayedId = gameData.statistics.lastPlayedLevel;
    if (lastPlayedId) {
      const level = levels.find((l) => l.id === lastPlayedId);
      if (level) {
        setSelectedLevel(level);
        setCurrentPage("game");
        return;
      }
    }
    handleStartGame();
  };

  const handleSelectLevel = (level: Level) => {
    setSelectedLevel(level);
    setCurrentPage("game");
  };

  const handleBackToMenu = () => {
    setCurrentPage("menu");
    setSelectedLevel(null);
  };

  const handleExportData = () => {
    try {
      const data = exportData();
      const blob = new Blob([data], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nonogram-save-${
        new Date().toISOString().split("T")[0]
      }.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      alert("数据导出成功！");
    } catch (error) {
      alert("导出失败：" + (error as Error).message);
    }
  };

  const handleImportData = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const jsonString = event.target?.result as string;
            const success = importData(jsonString);
            if (success) {
              alert("数据导入成功！");
              window.location.reload();
            } else {
              alert("导入失败：数据格式不正确");
            }
          } catch (error) {
            alert("导入失败：" + (error as Error).message);
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleClearData = () => {
    clearAllData();
    alert("数据已清除！");
    setCurrentPage("menu");
  };

  const handleLevelChange = (level: Level) => {
    setSelectedLevel(level);
  };

  const hasSavedGame = gameData.statistics.lastPlayedLevel !== null;

  return (
    <>
      {currentPage === "menu" && (
        <MainMenu
          hasSavedGame={hasSavedGame}
          totalCompleted={gameData.statistics.totalCompleted}
          totalPlayTime={gameData.statistics.totalPlayTime}
          onStartGame={handleStartGame}
          onContinueGame={hasSavedGame ? handleContinueGame : undefined}
          onSelectLevel={() => setCurrentPage("levelSelect")}
          onSettings={() => setCurrentPage("settings")}
        />
      )}

      {currentPage === "levelSelect" && (
        <LevelSelector
          levels={levels}
          levelProgress={gameData.levelProgress}
          onSelectLevel={handleSelectLevel}
          onBack={handleBackToMenu}
        />
      )}

      {currentPage === "settings" && (
        <Settings
          settings={gameData.settings}
          onSettingsChange={updateSettings}
          onExportData={handleExportData}
          onImportData={handleImportData}
          onClearData={handleClearData}
          onBack={handleBackToMenu}
        />
      )}

      {currentPage === "game" && selectedLevel && (
        <GamePage
          initialLevel={selectedLevel}
          onBack={handleBackToMenu}
          onLevelChange={handleLevelChange}
        />
      )}
    </>
  );
}

function App() {
  return (
    <GameDataProvider>
      <SettingsProvider>
        <AppContent />
      </SettingsProvider>
    </GameDataProvider>
  );
}

export default App;
