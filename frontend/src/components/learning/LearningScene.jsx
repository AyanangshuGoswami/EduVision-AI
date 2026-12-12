import { Component, lazy, Suspense, useEffect, useRef, useState } from "react";
import LearningSceneFallback from "./LearningSceneFallback";

const LearningScene3D = lazy(() => import("./LearningScene3D"));

class SceneErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error("Interactive learning scene failed; showing its static fallback.", error);
  }

  render() {
    if (this.state.failed) {
      return <LearningSceneFallback compact={this.props.compact} />;
    }

    return this.props.children;
  }
}

export default function LearningScene({ compact = false }) {
  const depthRef = useRef(null);
  const pointer = useRef({ x: 0, y: 0 });
  const invalidate = useRef(() => {});
  const [interactive, setInteractive] = useState(false);
  const [sceneVisible, setSceneVisible] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const smallScreen = window.matchMedia("(max-width: 680px)").matches;
    const saveData = navigator.connection?.saveData === true;
    const lowMemory = navigator.deviceMemory && navigator.deviceMemory <= 4;
    if (reducedMotion || smallScreen || saveData || lowMemory) {
      return;
    }

    if (!("IntersectionObserver" in window)) {
      setInteractive(true);
      setSceneVisible(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      setSceneVisible(entry.isIntersecting);
      if (entry.isIntersecting) {
        setInteractive(true);
      }
    }, { rootMargin: "160px" });

    if (depthRef.current) observer.observe(depthRef.current);
    return () => observer.disconnect();
  }, []);

  function handlePointerMove(event) {
    if (event.pointerType !== "mouse") return;

    const bounds = event.currentTarget.getBoundingClientRect();
    pointer.current.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
    pointer.current.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    event.currentTarget.style.setProperty("--scene-tilt-x", `${pointer.current.y * -5}deg`);
    event.currentTarget.style.setProperty("--scene-tilt-y", `${pointer.current.x * 7}deg`);
    event.currentTarget.style.setProperty("--scene-glow-x", `${((event.clientX - bounds.left) / bounds.width) * 100}%`);
    event.currentTarget.style.setProperty("--scene-glow-y", `${((event.clientY - bounds.top) / bounds.height) * 100}%`);
    invalidate.current();
  }

  function resetPointer() {
    pointer.current.x = 0;
    pointer.current.y = 0;
    if (depthRef.current) {
      depthRef.current.style.setProperty("--scene-tilt-x", "0deg");
      depthRef.current.style.setProperty("--scene-tilt-y", "0deg");
      depthRef.current.style.setProperty("--scene-glow-x", "50%");
      depthRef.current.style.setProperty("--scene-glow-y", "50%");
    }
    invalidate.current();
  }

  return (
    <div
      className={`learning-scene ${compact ? "learning-scene--compact" : ""}`}
      role="img"
      aria-label="A study PDF unfolds into organized topics and a video lesson"
    >
      <div className="scene-topline">
        <span>EduVision learning flow</span>
        <span>PDF <i /> Lesson</span>
      </div>

      <div
        className="scene-depth"
        ref={depthRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointer}
      >
        <span className="scene-orbit scene-orbit--one" aria-hidden="true" />
        <span className="scene-orbit scene-orbit--two" aria-hidden="true" />
        {interactive ? (
          <SceneErrorBoundary compact={compact}>
            <Suspense fallback={<LearningSceneFallback compact={compact} />}>
              <LearningScene3D
                compact={compact}
                active={sceneVisible}
                pointer={pointer}
                invalidate={invalidate}
              />
            </Suspense>
          </SceneErrorBoundary>
        ) : (
          <LearningSceneFallback compact={compact} />
        )}
      </div>

      <p className="scene-caption">A focused path from notes to understanding</p>
    </div>
  );
}
