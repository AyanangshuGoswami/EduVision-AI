
import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
} from "remotion";

type VisualObject = {
  id: string;
  type: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
};

type AnimationAction = {
  object_id: string;
  action: string;
  start_seconds: number;
  duration_seconds: number;
  target_x?: number;
  target_y?: number;
};

type StoryboardScene = {
  scene_number: number;
  scene_title: string;
  visual_type: string;
  narration: string;
  visual_description: string;
  visual_objects: VisualObject[];
  animation_actions: AnimationAction[];
  on_screen_text: string[];
  duration_seconds: number;
  audio_duration_seconds?: number;
  transition: string;
};

export type StoryboardProps = {
  storyboard: {
    topic_title: string;
    video_style: string;
    scenes: StoryboardScene[];
  };
};

const FPS = 30;

const clamp = (value: number) =>
  Math.max(0, Math.min(100, value));

const getSceneColors = (visualType: string) => {
  const type = (visualType || "").toLowerCase();

  if (type.includes("diagram") || type.includes("process")) {
    return {
      background:
        "linear-gradient(135deg, #101B3D 0%, #172554 55%, #134E4A 100%)",
      accent: "#67E8F9",
      glow: "rgba(34,211,238,0.16)",
    };
  }

  if (type.includes("comparison")) {
    return {
      background:
        "linear-gradient(135deg, #1E1B4B 0%, #312E81 55%, #164E63 100%)",
      accent: "#C4B5FD",
      glow: "rgba(167,139,250,0.18)",
    };
  }

  if (type.includes("example")) {
    return {
      background:
        "linear-gradient(135deg, #172554 0%, #164E63 55%, #115E59 100%)",
      accent: "#5EEAD4",
      glow: "rgba(45,212,191,0.16)",
    };
  }

  return {
    background:
      "linear-gradient(135deg, #101827 0%, #172554 55%, #312E81 100%)",
    accent: "#93C5FD",
    glow: "rgba(96,165,250,0.16)",
  };
};

const VisualElement: React.FC<{
  object: VisualObject;
  sceneFrame: number;
  actions: AnimationAction[];
}> = ({ object, sceneFrame, actions }) => {
  const action = actions.find(
    (item) => item.object_id === object.id
  );

  let x = object.x;
  let y = object.y;
  let opacity = 1;
  let scale = 1;
  let highlighted = false;

  if (action) {
    const start = action.start_seconds * FPS;
    const duration = Math.max(
      1,
      action.duration_seconds * FPS
    );

    const progress = interpolate(
      sceneFrame,
      [start, start + duration],
      [0, 1],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }
    );

    if (action.action === "appear") {
      opacity = progress;
      scale = 0.7 + progress * 0.3;
    }

    if (action.action === "disappear") {
      opacity = 1 - progress;
    }

    if (action.action === "move") {
      x = interpolate(
        progress,
        [0, 1],
        [object.x, action.target_x ?? object.x]
      );

      y = interpolate(
        progress,
        [0, 1],
        [object.y, action.target_y ?? object.y]
      );
    }

    if (action.action === "highlight") {
      highlighted =
        sceneFrame >= start &&
        sceneFrame <= start + duration;
    }

    if (action.action === "pulse") {
      scale =
        1 + Math.sin(progress * Math.PI * 4) * 0.1;
    }

    if (action.action === "transform") {
      scale = 0.8 + progress * 0.2;
    }
  }

  const width = Math.max(3, object.width);
  const height = Math.max(3, object.height);
  const color = object.color || "#3478F6";

  const commonStyle: React.CSSProperties = {
    position: "absolute",
    left: `${clamp(x)}%`,
    top: `${clamp(y)}%`,
    width: `${width}%`,
    height: `${height}%`,
    transform: `translate(-50%, -50%) scale(${scale})`,
    opacity,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    boxSizing: "border-box",
    zIndex: highlighted ? 5 : 2,
    fontFamily: "Arial, sans-serif",
    fontWeight: 700,
    filter: highlighted
      ? "drop-shadow(0 0 18px rgba(255,255,255,0.9))"
      : "none",
  };

  if (object.type === "text") {
    return (
      <div
        style={{
          ...commonStyle,
          color: highlighted ? "#FDE68A" : "#F8FAFC",
          fontSize: 26,
          textShadow: "0 3px 15px rgba(0,0,0,0.65)",
          padding: 8,
        }}
      >
        {object.label}
      </div>
    );
  }

  if (object.type === "circle") {
    return (
      <div
        style={{
          ...commonStyle,
          background: `radial-gradient(circle at 30% 25%, ${color}, ${color}CC)`,
          borderRadius: "50%",
          border: "3px solid rgba(255,255,255,0.8)",
          boxShadow: highlighted
            ? `0 0 35px ${color}`
            : "0 12px 35px rgba(0,0,0,0.35)",
          color: "white",
          padding: 8,
          fontSize: 20,
        }}
      >
        {object.label}
      </div>
    );
  }

  if (object.type === "triangle") {
    return (
      <div
        style={{
          ...commonStyle,
          background: color,
          clipPath: "polygon(50% 0%, 0% 100%, 100% 100%)",
          color: "white",
          paddingTop: "15%",
          fontSize: 17,
          filter: "drop-shadow(0 10px 12px rgba(0,0,0,0.3))",
        }}
      >
        {object.label}
      </div>
    );
  }

  if (
    object.type === "line" ||
    object.type === "arrow"
  ) {
    return (
      <div
        style={{
          ...commonStyle,
          height: 5,
          background: color,
          borderRadius: 20,
          transform: `translate(-50%, -50%) rotate(${object.height}deg)`,
          boxShadow: `0 0 12px ${color}`,
        }}
      >
        {object.type === "arrow" && (
          <span
            style={{
              position: "absolute",
              right: -8,
              top: -17,
              fontSize: 29,
              color,
            }}
          >
            ➜
          </span>
        )}
      </div>
    );
  }

  if (object.type === "cartoon_teacher") {
    return (
      <div
        style={{
          ...commonStyle,
          fontSize: 75,
          filter:
            "drop-shadow(0 12px 18px rgba(0,0,0,0.35))",
        }}
      >
        👨‍🏫
      </div>
    );
  }

  if (object.type === "image_placeholder") {
    return (
      <div
        style={{
          ...commonStyle,
          background:
            "linear-gradient(145deg, rgba(255,255,255,0.16), rgba(255,255,255,0.05))",
          border: `2px dashed ${color}`,
          borderRadius: 22,
          color: "#F8FAFC",
          padding: 16,
          fontSize: 19,
          boxShadow: "0 15px 35px rgba(0,0,0,0.2)",
        }}
      >
        {object.label}
      </div>
    );
  }

  return (
    <div
      style={{
        ...commonStyle,
        background: `linear-gradient(145deg, ${color}, ${color}BB)`,
        borderRadius: 20,
        border: "1px solid rgba(255,255,255,0.65)",
        boxShadow: highlighted
          ? `0 0 30px ${color}`
          : "0 14px 35px rgba(0,0,0,0.3)",
        color: "white",
        padding: 14,
        fontSize: 20,
      }}
    >
      {object.label}
    </div>
  );
};

const StoryboardSceneView: React.FC<{
  scene: StoryboardScene;
  sceneFrame: number;
  topicTitle: string;
}> = ({ scene, sceneFrame, topicTitle }) => {

  const colors = getSceneColors(scene.visual_type);
  const fadeFrames = 18;

  const fadeIn = interpolate(
    sceneFrame,
    [0, fadeFrames],
    [0, 1],
    { extrapolateRight: "clamp" }
  );

  const remainingFrames =
    (scene.audio_duration_seconds ??
      scene.duration_seconds) *
      FPS -
    sceneFrame;

  const fadeOut = interpolate(
    remainingFrames,
    [0, fadeFrames],
    [0, 1],
    { extrapolateLeft: "clamp" }
  );

  const transitionOpacity =
    scene.transition === "fade"
      ? Math.min(fadeIn, fadeOut)
      : 1;

  const titleOpacity = interpolate(
    sceneFrame,
    [5, 22],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const glowPosition = interpolate(
    sceneFrame,
    [0, 180],
    [0, 100],
    { extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        background: colors.background,
        opacity: transitionOpacity,
        fontFamily: "Arial, sans-serif",
        overflow: "hidden",
      }}
    >
      {/* Ambient background lighting */}
      <div
        style={{
          position: "absolute",
          width: 650,
          height: 650,
          left: `${glowPosition - 30}%`,
          top: -280,
          borderRadius: "50%",
          background: colors.glow,
          filter: "blur(90px)",
        }}
      />

      <div
        style={{
          position: "absolute",
          width: 550,
          height: 550,
          right: -200,
          bottom: -300,
          borderRadius: "50%",
          background: "rgba(99,102,241,0.12)",
          filter: "blur(90px)",
        }}
      />

      {/* Header */}
      <div
        style={{
          position: "absolute",
          top: 26,
          left: 55,
          right: 55,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          opacity: titleOpacity,
          zIndex: 10,
        }}
      >
        <div
          style={{
            color: colors.accent,
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: 2,
            textTransform: "uppercase",
            maxWidth: "48%",
          }}
        >
          {topicTitle}
        </div>

        <div
          style={{
            color: "rgba(255,255,255,0.7)",
            fontSize: 15,
            letterSpacing: 1,
            textAlign: "right",
            maxWidth: "48%",
          }}
        >
          SCENE {scene.scene_number}
        </div>
      </div>

      {/* Scene title */}
      <div
        style={{
          position: "absolute",
          top: 70,
          left: 55,
          right: 55,
          color: "white",
          fontSize: 32,
          fontWeight: 800,
          letterSpacing: -0.5,
          opacity: titleOpacity,
          textShadow: "0 3px 18px rgba(0,0,0,0.35)",
          zIndex: 10,
        }}
      >
        {scene.scene_title}
      </div>

      {/* Main visual canvas */}
      <div
        style={{
          position: "absolute",
          top: 125,
          left: 55,
          right: 55,
          bottom: 115,
          borderRadius: 26,
          background: "rgba(255,255,255,0.035)",
          border: "1px solid rgba(255,255,255,0.10)",
          boxShadow: "0 20px 55px rgba(0,0,0,0.13)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 50% 45%, rgba(255,255,255,0.055), transparent 65%)",
          }}
        />

        {scene.visual_objects?.map((object) => (
          <VisualElement
            key={object.id}
            object={object}
            sceneFrame={sceneFrame}
            actions={scene.animation_actions || []}
          />
        ))}

        {(!scene.visual_objects ||
          scene.visual_objects.length === 0) && (
          <div
            style={{
              position: "absolute",
              inset: 35,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "column",
              color: "white",
              textAlign: "center",
              gap: 18,
            }}
          >
            <div style={{ fontSize: 48 }}>✦</div>
            <div
              style={{
                fontSize: 25,
                fontWeight: 700,
                maxWidth: 750,
              }}
            >
              {scene.visual_description ||
                scene.scene_title}
            </div>
          </div>
        )}
      </div>

      {/* Bottom information panel */}
      <div
        style={{
          position: "absolute",
          bottom: 25,
          left: 55,
          right: 55,
          minHeight: 58,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
          flexWrap: "wrap",
          padding: "8px 14px",
          borderRadius: 18,
          background: "rgba(8,15,35,0.78)",
          border: "1px solid rgba(255,255,255,0.13)",
          boxShadow: "0 12px 35px rgba(0,0,0,0.2)",
          zIndex: 10,
        }}
      >
        {scene.on_screen_text?.length > 0 ? (
          scene.on_screen_text.map((item, index) => (
            <div
              key={index}
              style={{
                color: "#F8FAFC",
                fontSize: 17,
                fontWeight: 600,
                padding: "9px 16px",
                borderRadius: 30,
                background: "rgba(255,255,255,0.09)",
                border: `1px solid ${colors.accent}66`,
              }}
            >
              {item}
            </div>
          ))
        ) : (
          <div
            style={{
              color: "#CBD5E1",
              fontSize: 15,
              letterSpacing: 1,
            }}
          >
            EDUVISION AI • LEARN VISUALLY
          </div>
        )}
      </div>

      {/* Subtle progress line */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: `${Math.max(
            0,
            Math.min(
              100,
              (sceneFrame /
                Math.max(
                  1,
                  (scene.audio_duration_seconds ??
                    scene.duration_seconds) *
                    FPS
                )) *
                100
            )
          )}%`,
          height: 4,
          background: colors.accent,
          boxShadow: `0 0 12px ${colors.accent}`,
        }}
      />
    </AbsoluteFill>
  );
};

export const StoryboardComposition: React.FC<StoryboardProps> = ({
  storyboard,
}) => {
  const frame = useCurrentFrame();

  let elapsedFrames = 0;
  let activeScene = storyboard.scenes?.[0];
  let activeSceneFrame = 0;

  for (const scene of storyboard.scenes || []) {
    const sceneDuration = Math.max(
      1,
      Math.round(
        (scene.audio_duration_seconds ??
          scene.duration_seconds) * FPS
      )
    );

    if (frame < elapsedFrames + sceneDuration) {
      activeScene = scene;
      activeSceneFrame = frame - elapsedFrames;
      break;
    }

    elapsedFrames += sceneDuration;
  }

  if (!activeScene) {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: "#101B3D",
          color: "white",
          justifyContent: "center",
          alignItems: "center",
          fontSize: 32,
        }}
      >
        No storyboard scenes available
      </AbsoluteFill>
    );
  }

  return (
    <StoryboardSceneView
      scene={activeScene}
      sceneFrame={activeSceneFrame}
      topicTitle={storyboard.topic_title}
    />
  );
};
