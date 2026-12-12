import { BookOpen, FileText, Play } from "lucide-react";

export default function LearningSceneFallback({ compact = false }) {
  return (
    <div
      className={`scene-static-art ${compact ? "scene-static-art--compact" : ""}`}
      aria-hidden="true"
    >
      <div className="scene-paper-stack">
        <div className="scene-paper-edge" />
        <div className="scene-paper">
          <span className="scene-paper-mark"><FileText /></span>
          <span className="scene-paper-label">Study material</span>
          <strong>Course<br />notes</strong>
          <span className="scene-paper-rule" />
          <span className="scene-paper-lines">
            <i /><i /><i /><i /><i />
          </span>
          <span className="scene-paper-footer">Chapter notes</span>
        </div>
      </div>

      <div className="scene-topic-sheet">
        <span className="scene-card-kicker">Topics, in order</span>
        <strong>A clear outline</strong>
        <span className="scene-topic-row"><i />Key ideas</span>
        <span className="scene-topic-row"><i />Definitions</span>
        <span className="scene-topic-row"><i />Connections</span>
        <span className="scene-topic-foot">Built from your document</span>
      </div>

      <div className="scene-lesson-card">
        <div className="scene-lesson-bar">
          <span>Topic lesson</span>
          <span className="scene-lesson-dot" />
        </div>
        <div className="scene-lesson-art">
          <span className="scene-art-page scene-art-page-back" />
          <span className="scene-art-page scene-art-page-front">
            <BookOpen />
          </span>
          <span className="scene-play"><Play fill="currentColor" /></span>
        </div>
        <div className="scene-lesson-caption">
          <strong>Teacher-led video</strong>
          <span>One topic, clearly explained</span>
        </div>
        <div className="scene-progress"><i /></div>
      </div>

      <div className="scene-thread">
        <span>Document</span><i /><span>Topics</span><i /><span>Lesson</span>
      </div>
    </div>
  );
}
