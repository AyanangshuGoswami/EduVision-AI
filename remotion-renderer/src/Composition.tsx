
import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Composition,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

type Props = {};

const calculateMetadata: CalculateMetadataFunction<Props> = () => {
  return {
    durationInFrames: 450,
    fps: 30,
    width: 1280,
    height: 720,
  };
};

const fade = (frame: number, start: number, duration = 30) =>
  interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

const LeafIllustration: React.FC<{ frame: number }> = ({ frame }) => {
  const leafScale = spring({
    frame: Math.max(0, frame - 10),
    fps: 30,
    config: { damping: 14 },
  });

  const sunOpacity = fade(frame, 35);
  const waterOpacity = fade(frame, 100);
  const co2Opacity = fade(frame, 175);
  const oxygenOpacity = fade(frame, 270);

  return (
    <svg viewBox="0 0 700 500" width="100%" height="100%">
      <defs>
        <linearGradient id="leafGradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a3e635" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>

        <linearGradient id="stemGradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#84cc16" />
          <stop offset="100%" stopColor="#16a34a" />
        </linearGradient>

        <marker
          id="greenArrow"
          markerWidth="10"
          markerHeight="10"
          refX="8"
          refY="3"
          orient="auto"
        >
          <path d="M0,0 L0,6 L9,3 z" fill="#86efac" />
        </marker>
      </defs>

      {/* Sun */}
      <g opacity={sunOpacity}>
        <circle cx="345" cy="65" r="31" fill="#facc15" />
        <circle
          cx="345"
          cy="65"
          r="43"
          fill="none"
          stroke="#fde68a"
          strokeWidth="3"
          opacity="0.5"
        />
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = (i * Math.PI) / 4;
          const x1 = 345 + Math.cos(angle) * 50;
          const y1 = 65 + Math.sin(angle) * 50;
          const x2 = 345 + Math.cos(angle) * 65;
          const y2 = 65 + Math.sin(angle) * 65;

          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#facc15"
              strokeWidth="4"
              strokeLinecap="round"
            />
          );
        })}

        <path
          d="M345 120 L345 195"
          stroke="#facc15"
          strokeWidth="3"
          strokeDasharray="7 8"
          opacity="0.8"
        />

        <text x="345" y="24" fill="#fde68a" fontSize="17" textAnchor="middle">
          SUNLIGHT
        </text>
      </g>

      {/* Main leaf */}
      <g
        transform={`translate(345 255) scale(${leafScale}) translate(-345 -255)`}
      >
        <path
          d="M345 255 C270 85 80 145 100 290 C120 425 280 405 345 255"
          fill="url(#leafGradient)"
          stroke="#bbf7d0"
          strokeWidth="3"
        />

        <path
          d="M345 255 C420 85 610 145 590 290 C570 425 410 405 345 255"
          fill="url(#leafGradient)"
          stroke="#bbf7d0"
          strokeWidth="3"
        />

        {/* Leaf veins */}
        <path
          d="M345 255 Q250 245 140 190 M345 255 Q250 300 155 335 M345 255 Q440 245 550 190 M345 255 Q440 300 535 335"
          fill="none"
          stroke="#dcfce7"
          strokeWidth="4"
          opacity="0.7"
        />

        <path
          d="M345 255 Q330 335 345 415"
          fill="none"
          stroke="#dcfce7"
          strokeWidth="5"
        />

        <path
          d="M345 255 Q330 215 345 175"
          fill="none"
          stroke="#dcfce7"
          strokeWidth="4"
        />
      </g>

      {/* Stem and roots */}
      <path
        d="M345 255 L345 435 M345 435 Q300 460 280 485 M345 435 Q390 460 410 485 M345 435 L345 490"
        fill="none"
        stroke="url(#stemGradient)"
        strokeWidth="8"
        strokeLinecap="round"
      />

      {/* Water entering roots */}
      <g opacity={waterOpacity}>
        {[0, 1, 2, 3].map((i) => {
          const y = 445 + ((frame * 2 + i * 22) % 65);
          const x = 280 + i * 30;

          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="6"
              fill="#38bdf8"
              opacity="0.9"
            />
          );
        })}

        <path
          d="M300 440 Q310 400 325 365"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="4"
          strokeDasharray="7 8"
          markerEnd="url(#greenArrow)"
        />

        <text x="190" y="475" fill="#7dd3fc" fontSize="17">
          WATER (H₂O)
        </text>
      </g>

      {/* Carbon dioxide */}
      <g opacity={co2Opacity}>
        <circle cx="75" cy="250" r="20" fill="#60a5fa" opacity="0.9" />
        <text
          x="75"
          y="256"
          textAnchor="middle"
          fill="#fff"
          fontSize="13"
          fontWeight="bold"
        >
          CO₂
        </text>

        <path
          d="M100 250 Q150 250 190 260"
          stroke="#60a5fa"
          strokeWidth="4"
          fill="none"
          strokeDasharray="7 7"
          markerEnd="url(#greenArrow)"
        />

        <text x="35" y="210" fill="#93c5fd" fontSize="17">
          CO₂
        </text>
      </g>

      {/* Oxygen release */}
      <g opacity={oxygenOpacity}>
        {[0, 1, 2].map((i) => {
          const x = 510 + i * 38;
          const y = 160 - ((frame * 1.5 + i * 25) % 75);

          return (
            <g key={i}>
              <circle cx={x} cy={y} r="17" fill="#38bdf8" />
              <text
                x={x}
                y={y + 5}
                fill="#fff"
                fontSize="11"
                textAnchor="middle"
                fontWeight="bold"
              >
                O₂
              </text>
            </g>
          );
        })}

        <text x="510" y="90" fill="#7dd3fc" fontSize="18">
          OXYGEN RELEASE
        </text>
      </g>
    </svg>
  );
};

export const MyComponent: React.FC<Props> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scenes = [
    {
      time: 0,
      title: "What is Photosynthesis?",
      subtitle: "The process plants use to make their own food.",
    },
    {
      time: 60,
      title: "Step 1: Sunlight",
      subtitle: "Chlorophyll absorbs energy from sunlight.",
    },
    {
      time: 135,
      title: "Step 2: Water",
      subtitle: "Roots absorb water from the soil.",
    },
    {
      time: 210,
      title: "Step 3: Carbon Dioxide",
      subtitle: "Leaves take in carbon dioxide from the air.",
    },
    {
      time: 285,
      title: "Step 4: Food Production",
      subtitle: "Light energy helps convert water and carbon dioxide into glucose.",
    },
    {
      time: 360,
      title: "Step 5: Oxygen",
      subtitle: "Oxygen is released into the atmosphere.",
    },
  ];

  const activeScene =
    [...scenes].reverse().find((scene) => frame >= scene.time) ?? scenes[0];

  const sceneProgress = spring({
    frame: Math.max(0, frame - activeScene.time),
    fps,
    config: { damping: 18 },
  });

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at 50% 40%, #164e38 0%, #082b24 55%, #041b19 100%)",
        fontFamily: "Arial, sans-serif",
        color: "#ffffff",
      }}
    >
      {/* Header */}
      <div
        style={{
          position: "absolute",
          top: 30,
          left: 55,
          right: 55,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ fontSize: 19, color: "#86efac", fontWeight: 700 }}>
          EDVISION AI
        </div>

        <div style={{ fontSize: 15, color: "#a7f3d0" }}>
          BIOLOGY • PLANT SCIENCE
        </div>
      </div>

      {/* Main title */}
      <div
        style={{
          position: "absolute",
          top: 95,
          left: 55,
          right: 55,
          opacity: fade(frame, 0, 20),
          transform: `translateY(${interpolate(fade(frame, 0, 20), [0, 1], [20, 0])}px)`,
        }}
      >
        <div
          style={{
            fontSize: 38,
            fontWeight: 800,
            letterSpacing: -1,
          }}
        >
          {activeScene.title}
        </div>

        <div
          style={{
            marginTop: 10,
            fontSize: 19,
            color: "#bbf7d0",
          }}
        >
          {activeScene.subtitle}
        </div>
      </div>

      {/* Animated illustration */}
      <div
        style={{
          position: "absolute",
          left: 40,
          top: 190,
          width: 730,
          height: 480,
        }}
      >
        <LeafIllustration frame={frame} />
      </div>

      {/* Explanation panel */}
      <div
        style={{
          position: "absolute",
          right: 55,
          top: 245,
          width: 350,
          padding: 26,
          borderRadius: 22,
          backgroundColor: "rgba(255,255,255,0.07)",
          border: "1px solid rgba(187,247,208,0.2)",
          opacity: fade(frame, activeScene.time, 15),
          transform: `translateY(${interpolate(sceneProgress, [0, 1], [20, 0])}px)`,
        }}
      >
        <div
          style={{
            fontSize: 15,
            color: "#86efac",
            fontWeight: 700,
            marginBottom: 16,
            letterSpacing: 2,
          }}
        >
          LEARNING POINT
        </div>

        <div style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.4 }}>
          {activeScene.title}
        </div>

        <div
          style={{
            marginTop: 16,
            fontSize: 17,
            lineHeight: 1.7,
            color: "#d1fae5",
          }}
        >
          {activeScene.subtitle}
        </div>

        <div
          style={{
            marginTop: 25,
            height: 5,
            borderRadius: 10,
            backgroundColor: "rgba(255,255,255,0.15)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${((frame % 75) / 75) * 100}%`,
              backgroundColor: "#86efac",
            }}
          />
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          position: "absolute",
          bottom: 20,
          left: 55,
          right: 55,
          display: "flex",
          justifyContent: "space-between",
          color: "#a7f3d0",
          fontSize: 13,
        }}
      >
        <span>EDUCATIONAL VIDEO DEMO</span>
        <span>POWERED BY REMOTION</span>
      </div>
    </AbsoluteFill>
  );
};

export const MyComposition = () => {
  return (
    <Composition
      id="MyComp"
      component={MyComponent}
      durationInFrames={450}
      fps={30}
      width={1280}
      height={720}
      calculateMetadata={calculateMetadata}
    />
  );
};
