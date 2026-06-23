import { useCurrentFrame, useVideoConfig } from "remotion";
import { noise2D } from "@remotion/noise";

type FilmGrainProps = {
  opacity?: number;
  speed?: number;
};

export const FilmGrain: React.FC<FilmGrainProps> = ({
  opacity = 0.08,
  speed = 2.5,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const cols = 60;
  const rows = 34;
  const cellW = width / cols;
  const cellH = height / rows;

  return (
    <svg
      width={width}
      height={height}
      style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
    >
      {Array.from({ length: rows }, (_, row) =>
        Array.from({ length: cols }, (_, col) => {
          const n = noise2D(
            "grain",
            col * 0.3 + frame * speed * 0.01,
            row * 0.3 + frame * speed * 0.01
          );
          const brightness = Math.round(((n + 1) / 2) * 255);
          return (
            <rect
              key={`${row}-${col}`}
              x={col * cellW}
              y={row * cellH}
              width={cellW + 1}
              height={cellH + 1}
              fill={`rgb(${brightness},${brightness},${brightness})`}
              fillOpacity={opacity}
            />
          );
        })
      )}
    </svg>
  );
};
