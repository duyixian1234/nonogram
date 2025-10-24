import { useState, useEffect, useCallback } from "react";

/**
 * 计时器 Hook
 */
export function useTimer(isPaused: boolean = false, initialTime: number = 0) {
  const [seconds, setSeconds] = useState(initialTime);

  useEffect(() => {
    if (isPaused) {
      return;
    }

    const interval = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isPaused]);

  const reset = useCallback(() => {
    setSeconds(0);
  }, []);

  const setTime = useCallback((time: number) => {
    setSeconds(time);
  }, []);

  // 格式化为 MM:SS
  const formattedTime = `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;

  return {
    seconds,
    formattedTime,
    reset,
    setTime,
  };
}
