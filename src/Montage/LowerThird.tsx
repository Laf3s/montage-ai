import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { makeRect } from "@remotion/shapes";

type LowerThirdProps = {
  title: string;
  subtitle: string;
  accentColor: string;
};

export const LowerThird: React.FC<LowerThirdProps> = ({
  title,
  subtitle,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterDuration = Math.round(fps * 0.4);
  const exitStart = Math.round(fps * 3.5);
  const exitDuration = Math.round(fps * 0.3);

  const slideX = interpolate(frame, [0, enterDuration], [-400, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const exitX = interpolate(
    frame,
    [exitStart, exitStart + exitDuration],
    [0, -400],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const translateX = frame >= exitStart ? exitX : slideX;

  const barPath = makeRect({ width: 6, height: 52, cornerRadius: 2 });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 120,
        left: 80,
        transform: `translateX(${translateX}px)`,
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
      }}
    >
      <svg width={6} height={52} viewBox="0 0 6 52">
        <path d={barPath.path} fill={accentColor} />
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span
          style={{
            fontFamily: "sans-serif",
            fontSize: 28,
            fontWeight: 700,
            color: "#ffffff",
            textShadow: "0 2px 8px rgba(0,0,0,0.6)",
            letterSpacing: "-0.3px",
          }}
        >
          {title}
        </span>
        <span
          style={{
            fontFamily: "sans-serif",
            fontSize: 16,
            fontWeight: 400,
            color: "rgba(255,255,255,0.82)",
            textShadow: "0 1px 4px rgba(0,0,0,0.5)",
            letterSpacing: "0.2px",
          }}
        >
          {subtitle}
        </span>
      </div>
    </div>
  );
};
