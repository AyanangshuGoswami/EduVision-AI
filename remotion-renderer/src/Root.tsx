
import React from "react";
import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { StoryboardComposition } from "./StoryboardComposition";

const sampleStoryboard = {
  topic_title: "Photosynthesis",
  video_style: "Professional educational motion graphics",
  scenes: [
    {
      scene_number: 1,
      scene_title: "Understanding Photosynthesis",
      visual_type: "diagram",
      narration: "Plants use sunlight to make their own food.",
      visual_description: "A simple animated diagram of photosynthesis.",
      visual_objects: [
        {
          id: "sun",
          type: "circle",
          label: "SUN",
          x: 25,
          y: 30,
          width: 15,
          height: 15,
          color: "#FACC15",
        },
        {
          id: "plant",
          type: "rectangle",
          label: "PLANT",
          x: 55,
          y: 55,
          width: 25,
          height: 30,
          color: "#16A34A",
        },
        {
          id: "sunlight",
          type: "arrow",
          label: "Sunlight",
          x: 40,
          y: 43,
          width: 20,
          height: 0,
          color: "#FDE047",
        },
      ],
      animation_actions: [
        {
          object_id: "sun",
          action: "pulse",
          start_seconds: 0,
          duration_seconds: 3,
        },
        {
          object_id: "plant",
          action: "appear",
          start_seconds: 1,
          duration_seconds: 2,
        },
      ],
      on_screen_text: ["Sunlight", "Water", "Carbon dioxide"],
      duration_seconds: 15,
      transition: "fade",
    },
  ],
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />

      <Composition
        id="StoryboardComp"
        component={StoryboardComposition}
        durationInFrames={450}
        fps={30}
        width={1280}
        height={720}
                defaultProps={{
          storyboard: sampleStoryboard,
        }}
        calculateMetadata={({ props }) => {
          const totalDuration = props.storyboard.scenes.reduce(
            (total, scene) =>
              total +
              (scene.audio_duration_seconds ?? scene.duration_seconds),
            0
          );

          return {
            durationInFrames: Math.ceil(totalDuration * 30),
          };
        }}
      />
    </>
  );
};
