import { AbsoluteFill, useVideoConfig } from "remotion";
import {
  TransitionSeries,
  linearTiming,
  springTiming,
  type TransitionPresentation,
} from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { FilmGrain } from "./FilmGrain";
import { LowerThird } from "./LowerThird";
import { SceneClip } from "./SceneClip";

const TRANSITION_FRAMES = 20;

const scenes = [
  {
    backgroundColor: "#1a1a2e",
    label: "Scène 01 — Intro",
    lowerTitle: "Montage AI",
    lowerSub: "Powered by Remotion",
    accentColor: "#e94560",
  },
  {
    backgroundColor: "#16213e",
    label: "Scène 02 — Transitions",
    lowerTitle: "Transitions fluides",
    lowerSub: "Fade · Slide · Wipe",
    accentColor: "#0f3460",
  },
  {
    backgroundColor: "#0f3460",
    label: "Scène 03 — Motion Blur",
    lowerTitle: "Motion Blur",
    lowerSub: "CameraMotionBlur @ 180°",
    accentColor: "#533483",
  },
  {
    backgroundColor: "#533483",
    label: "Scène 04 — Outro",
    lowerTitle: "Fin du montage",
    lowerSub: "DaVinci-style avec Remotion",
    accentColor: "#e94560",
  },
];

const getTransition = (
  index: number
): {
  presentation: TransitionPresentation<Record<string, unknown>>;
  timing: ReturnType<typeof linearTiming>;
} => {
  if (index === 0) {
    return {
      presentation: fade(),
      timing: linearTiming({ durationInFrames: TRANSITION_FRAMES }),
    };
  }
  if (index === 1) {
    return {
      presentation: slide({ direction: "from-right" }),
      timing: springTiming({
        config: { damping: 200 },
        durationInFrames: TRANSITION_FRAMES,
      }),
    };
  }
  return {
    presentation: wipe({ direction: "from-top-left" }),
    timing: springTiming({
      config: { damping: 200 },
      durationInFrames: TRANSITION_FRAMES,
    }),
  };
};

export const MontageComposition: React.FC = () => {
  const { fps } = useVideoConfig();
  const clipDuration = fps * 3;

  return (
    <AbsoluteFill>
      <TransitionSeries>
        {scenes.map((scene, i) => {
          const transition = getTransition(i);
          return (
            <>
              <TransitionSeries.Sequence
                key={`scene-${i}`}
                durationInFrames={clipDuration}
              >
                <SceneClip
                  backgroundColor={scene.backgroundColor}
                  label={scene.label}
                  index={i}
                />
                <LowerThird
                  title={scene.lowerTitle}
                  subtitle={scene.lowerSub}
                  accentColor={scene.accentColor}
                />
              </TransitionSeries.Sequence>

              {i < scenes.length - 1 && (
                <TransitionSeries.Transition
                  key={`transition-${i}`}
                  presentation={transition.presentation}
                  timing={transition.timing}
                />
              )}
            </>
          );
        })}
      </TransitionSeries>

      <FilmGrain opacity={0.06} speed={3} />
    </AbsoluteFill>
  );
};

export const montageDurationInFrames =
  scenes.length * 90 - (scenes.length - 1) * TRANSITION_FRAMES;
