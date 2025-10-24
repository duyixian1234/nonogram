import type { Level } from "@/types";

/**
 * 专家关卡 (20x20)
 * 关卡 97-128
 */
export const expertLevels: Level[] = [
  {
    id: 73,
    size: 20,
    difficulty: "expert",
    name: "终极心形",
    category: "符号",
    solution: Array(20)
      .fill(0)
      .map((_, row) =>
        Array(20)
          .fill(0)
          .map((_, col) => {
            // Create a large heart shape
            const x = col - 9.5;
            const y = row - 9.5;
            const inHeart =
              Math.pow(x, 2) +
                Math.pow(y, 2) -
                1.2 * Math.abs(x) * Math.sqrt(Math.abs(y)) <
              40;
            return inHeart ? 1 : 0;
          })
      ),
  },
  {
    id: 74,
    size: 20,
    difficulty: "expert",
    name: "终极星星",
    category: "符号",
    solution: Array(20)
      .fill(0)
      .map((_, row) =>
        Array(20)
          .fill(0)
          .map((_, col) => {
            const centerX = 9.5;
            const centerY = 9.5;
            const x = col - centerX;
            const y = row - centerY;

            // Create a star shape using distance calculations
            const angle = Math.atan2(y, x);
            const distance = Math.sqrt(x * x + y * y);
            const starPoints = 5;
            const starDepth = 0.5;

            const starAngle = (Math.PI * 2) / (starPoints * 2);
            const starRadius = 8;
            const innerRadius = starRadius * starDepth;

            const radius =
              distance <= starRadius
                ? Math.floor(angle / starAngle) % 2 === 0
                  ? starRadius
                  : innerRadius
                : 0;

            return distance <= radius ? 1 : 0;
          })
      ),
  },
];
