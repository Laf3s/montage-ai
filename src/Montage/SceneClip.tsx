import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { makeCircle, makeRect } from "@remotion/shapes";
import { CameraMotionBlur } from "@remotion/motion-blur";

type SceneClipProps = {
  backgroundColor: string;
  label: string;
  index: number;
};

export const SceneClip: React.FC<SceneClipProps> = ({
  backgroundColor,
  label,
  index,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const scale = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });

  const rotate = interpolate(frame, [0, fps * 2], [0, 360]);

  const circleSize = Math.min(width, height) * 0.35;
  const circlePath = makeCircle({ radius: circleSize / 2 });
  const rectPath = makeRect({
    width: circleSize * 0.6,
    height: circleSize * 0.6,
    cornerRadius: 16,
  });

  const shapeOpacity = interpolate(frame, [0, 10], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: 24,
      }}
    >
      <CameraMotionBlur shutterAngle={180} samples={10}>
        <svg
          width={circleSize}
          height={circleSize}
          viewBox={`0 0 ${circleSize} ${circleSize}`}
          style={{
            transform: `scale(${scale}) rotate(${rotate}deg)`,
            opacity: shapeOpacity,
          }}
        >
          {index % 2 === 0 ? (
            <path
              d={circlePath.path}
              fill="rgba(255,255,255,0.25)"
              stroke="rgba(255,255,255,0.6)"
              strokeWidth={3}
            />
          ) : (
            <path
              d={rectPath.path}
              fill="rgba(255,255,255,0.25)"
              stroke="rgba(255,255,255,0.6)"
              strokeWidth={3}
            />
          )}
        </svg>
      </CameraMotionBlur>

      <span
        style={{
          color: "rgba(255,255,255,0.9)",
          fontSize: 32,
          fontWeight: 600,
          fontFamily: "sans-serif",
          letterSpacing: "1px",
          transform: `scale(${scale})`,
        }}
      >
        {label}
      </span>
    </AbsoluteFill>
  );
};
