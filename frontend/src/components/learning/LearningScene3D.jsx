import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { CanvasTexture, SRGBColorSpace } from "three";
import LearningSceneFallback from "./LearningSceneFallback";

function makeTexture(width, height, paint) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create the learning scene texture.");

  paint(context, width, height);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createCoverTexture() {
  return makeTexture(512, 720, (context, width, height) => {
    context.fillStyle = "#f6f3e8";
    context.fillRect(0, 0, width, height);
    context.fillStyle = "#247559";
    context.fillRect(44, 58, 52, 4);
    context.font = "500 24px Arial";
    context.fillText("EDUVISION  /  STUDY NOTES", 44, 112);
    context.fillStyle = "#182722";
    context.font = "400 62px Georgia";
    context.fillText("Course", 44, 228);
    context.fillText("notes", 44, 302);
    context.fillStyle = "#247559";
    context.fillRect(44, 350, 104, 8);

    context.fillStyle = "#d9d7c9";
    [414, 454, 494, 534, 574].forEach((y, index) => {
      context.fillRect(44, y, index === 1 || index === 4 ? 300 : 390, 8);
    });

    context.strokeStyle = "#d9d7c9";
    context.beginPath();
    context.moveTo(44, 642);
    context.lineTo(width - 44, 642);
    context.stroke();
    context.fillStyle = "#5b6960";
    context.font = "400 20px Arial";
    context.fillText("Chapter notes", 44, 678);
  });
}

function createTopicTexture() {
  return makeTexture(640, 480, (context, width) => {
    context.fillStyle = "#fbfaf4";
    context.fillRect(0, 0, width, 480);
    context.fillStyle = "#5b6960";
    context.font = "400 22px Arial";
    context.fillText("TOPICS, IN ORDER", 38, 56);
    context.fillStyle = "#182722";
    context.font = "400 40px Georgia";
    context.fillText("A clear outline", 38, 112);

    const rows = ["Key ideas", "Definitions", "Connections"];
    rows.forEach((label, index) => {
      const y = 172 + index * 80;
      context.strokeStyle = "#d7d6cb";
      context.beginPath();
      context.moveTo(38, y - 22);
      context.lineTo(width - 38, y - 22);
      context.stroke();
      context.fillStyle = "#247559";
      context.beginPath();
      context.arc(48, y + 6, 6, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#3e4c45";
      context.font = "400 26px Arial";
      context.fillText(label, 72, y + 14);
    });
  });
}

function createLessonTexture() {
  return makeTexture(720, 440, (context, width) => {
    context.fillStyle = "#f2f0e6";
    context.fillRect(0, 0, width, 440);
    context.fillStyle = "#5b6960";
    context.font = "400 22px Arial";
    context.fillText("TOPIC LESSON", 28, 38);
    context.fillStyle = "#247559";
    context.beginPath();
    context.arc(width - 36, 30, 7, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#dcebe1";
    context.fillRect(28, 64, width - 56, 220);
    context.fillStyle = "#c2dacb";
    context.beginPath();
    context.ellipse(width * 0.52, 250, 190, 26, 0, 0, Math.PI * 2);
    context.fill();

    context.save();
    context.translate(width * 0.52, 174);
    context.rotate(-0.08);
    context.fillStyle = "#f7f5eb";
    context.fillRect(-106, -54, 100, 110);
    context.fillRect(6, -54, 100, 110);
    context.strokeStyle = "#315d49";
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(0, -48);
    context.lineTo(0, 54);
    context.stroke();
    context.restore();

    context.fillStyle = "#182722";
    context.font = "600 24px Arial";
    context.fillText("Teacher-led video", 28, 330);
    context.fillStyle = "#5b6960";
    context.font = "400 20px Arial";
    context.fillText("One topic, clearly explained", 28, 362);
    context.fillStyle = "#d9d7c9";
    context.fillRect(28, 396, width - 56, 4);
    context.fillStyle = "#247559";
    context.fillRect(28, 396, (width - 56) * 0.38, 4);
  });
}

function SceneObjects({ pointer, compact }) {
  const group = useRef(null);
  const textures = useMemo(() => ({
    cover: createCoverTexture(),
    topics: createTopicTexture(),
    lesson: createLessonTexture()
  }), []);

  useEffect(() => () => {
    Object.values(textures).forEach((texture) => texture.dispose());
  }, [textures]);

  useFrame((state, delta) => {
    if (!group.current) return;

    const targetX = pointer.current.y * 0.055;
    const targetY = pointer.current.x * -0.09;
    const smoothing = 1 - Math.exp(-delta * 9);
    const idleX = Math.sin(state.clock.elapsedTime * 0.52) * 0.018;
    const idleY = Math.cos(state.clock.elapsedTime * 0.38) * 0.026;
    const floatY = Math.sin(state.clock.elapsedTime * 0.72) * 0.09;

    group.current.rotation.x += (targetX + idleX - group.current.rotation.x) * smoothing;
    group.current.rotation.y += (targetY + idleY - group.current.rotation.y) * smoothing;
    group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.31) * 0.012;
    group.current.position.y += (floatY - group.current.position.y) * smoothing;
  });

  return (
    <>
      <color attach="background" args={["#091114"]} />
      <ambientLight intensity={1.15} />
      <directionalLight color="#edffe9" intensity={2.1} position={[-3, 5, 6]} />
      <directionalLight color="#8acaff" intensity={0.55} position={[5, -2, 2]} />

      <group ref={group} scale={compact ? 0.82 : 1}>
        <mesh position={[0, 0, -1.5]}>
          <planeGeometry args={[10, 7]} />
          <meshBasicMaterial color="#091114" />
        </mesh>

        <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.16} floatingRange={[-0.1, 0.1]}>
          <group position={[-1.45, 0.05, -0.35]} rotation={[0.02, 0.14, -0.09]}>
            <mesh position={[0, 0, -0.1]}>
              <boxGeometry args={[2.12, 2.92, 0.22]} />
              <meshStandardMaterial color="#173a30" roughness={0.82} />
            </mesh>
            <mesh position={[0, 0, 0.035]}>
              <boxGeometry args={[1.96, 2.76, 0.08]} />
              <meshStandardMaterial color="#e8e5d8" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0, 0.08]}>
              <planeGeometry args={[1.82, 2.62]} />
              <meshBasicMaterial map={textures.cover} />
            </mesh>
          </group>
        </Float>

        <Float speed={1.05} rotationIntensity={0.06} floatIntensity={0.2} floatingRange={[-0.12, 0.12]}>
          <group position={[1.18, 0.82, 0.14]} rotation={[0.02, -0.1, 0.06]}>
            <mesh>
              <boxGeometry args={[2.64, 1.98, 0.14]} />
              <meshStandardMaterial color="#f0eee3" roughness={0.88} />
            </mesh>
            <mesh position={[0, 0, 0.076]}>
              <planeGeometry args={[2.54, 1.88]} />
              <meshBasicMaterial map={textures.topics} />
            </mesh>
          </group>
        </Float>

        <Float speed={1.3} rotationIntensity={0.07} floatIntensity={0.14} floatingRange={[-0.09, 0.09]}>
          <group position={[1.02, -0.96, 0.52]} rotation={[0.015, -0.07, -0.035]}>
            <mesh>
              <boxGeometry args={[3.24, 1.98, 0.16]} />
              <meshStandardMaterial color="#e5e3d8" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0, 0.084]}>
              <planeGeometry args={[3.12, 1.86]} />
              <meshBasicMaterial map={textures.lesson} />
            </mesh>
            <mesh position={[0.12, 0.1, 0.1]}>
              <circleGeometry args={[0.2, 32]} />
              <meshStandardMaterial color="#286c54" roughness={0.7} />
            </mesh>
            <mesh position={[0.16, 0.1, 0.11]} rotation={[0, 0, -Math.PI / 2]}>
              <coneGeometry args={[0.075, 0.14, 3]} />
              <meshBasicMaterial color="#faf9f4" />
            </mesh>
          </group>
        </Float>
      </group>
    </>
  );
}

export default function LearningScene3D({ compact, active, pointer, invalidate }) {
  return (
    <Canvas
      className="scene-canvas"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      aria-hidden="true"
      dpr={compact ? [1, 1.2] : [1, 1.35]}
      camera={{ position: [0, 0, compact ? 9.8 : 9], fov: 40 }}
      gl={{ alpha: false, antialias: true, powerPreference: "low-power" }}
      frameloop={active ? "always" : "never"}
      onCreated={({ invalidate: requestRender }) => {
        invalidate.current = requestRender;
        requestRender();
      }}
      fallback={<LearningSceneFallback compact={compact} />}
    >
      <SceneObjects pointer={pointer} compact={compact} />
    </Canvas>
  );
}
