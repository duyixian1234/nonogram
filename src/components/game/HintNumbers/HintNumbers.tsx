import type { Hint } from "@/types";
import styles from "./HintNumbers.module.css";

interface HintNumbersProps {
  hints: Hint; // Hint 本身就是 number[]
  isComplete?: boolean;
  orientation: "horizontal" | "vertical";
}

export function HintNumbers({
  hints,
  isComplete = false,
  orientation,
}: HintNumbersProps) {
  return (
    <div
      className={`${styles.hints} ${styles[orientation]} ${
        isComplete ? styles.complete : ""
      }`}
    >
      {hints.map((hint, index) => (
        <span key={index} className={styles.hint}>
          {hint}
        </span>
      ))}
    </div>
  );
}
