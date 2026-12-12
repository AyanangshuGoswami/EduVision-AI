
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft, BookOpen, BrainCircuit, CheckCircle2, ChevronRight, Clapperboard,
  CloudUpload, Download, FileText, Film, GraduationCap, LayoutDashboard,
  LoaderCircle, Plus, PlayCircle, RefreshCw, Search, Sparkles, Trash2, UploadCloud,
  Video, WandSparkles, Mic
} from "lucide-react";
import { api } from "./services/api";
import LandingPage from "./components/landing/EduvisionLanding";

const dateLabel = (v) =>
  new Date(v).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

const VIEWS = {
  dashboard: { label: "Dashboard", icon: LayoutDashboard },
  projects: { label: "My projects", icon: BookOpen },
  library: { label: "Video library", icon: Film }
};

const TABS = [
  ["overview", "Overview"],
  ["learn", "Lesson"],
  ["points", "Key points"],
  ["quiz", "Quiz"]
];

export default function App() {
  const [projects, setProjects] = useState([]);
  const [health, setHealth] = useState("checking");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState("");
  const [deleting, setDeleting] = useState("");

  const fromHash = () => {
    const h = window.location.hash.slice(1);
    return h in VIEWS ? h : "home";
  };

  const [view, setView] = useState(fromHash);
  const [query, setQuery] = useState("");
  const [dragging, setDragging] = useState(false);
  const [tab, setTab] = useState("overview");

  const [lesson, setLesson] = useState(null);
  const [lessonLoading, setLessonLoading] = useState("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonProjectId, setLessonProjectId] = useState("");
  const [lessonTopicIndex, setLessonTopicIndex] = useState(null);

  const [storyboard, setStoryboard] = useState(null);
  const [storyboardLoading, setStoryboardLoading] = useState(false);
  const [storyboardError, setStoryboardError] = useState("");

  const [audioUrl, setAudioUrl] = useState("");
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState("");

  const [videoUrl, setVideoUrl] = useState("");
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState("");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // PDF question answering
  const [question, setQuestion] = useState("");
  const [askResult, setAskResult] = useState(null);
  const [askLoading, setAskLoading] = useState(false);
  const [askError, setAskError] = useState("");

  const fileInput = useRef(null);

  useEffect(() => () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
  }, [audioUrl]);

  useEffect(() => () => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
  }, [videoUrl]);

  // Keep the active page in sync with the URL hash.
  useEffect(() => {
    const onHash = () => {
      setView(fromHash());
      closeLesson();
    };

    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Success messages fade away on their own.
  useEffect(() => {
    if (!notice) return;

    const t = setTimeout(() => setNotice(""), 6000);
    return () => clearTimeout(t);
  }, [notice]);

  // Esc closes the lesson page.
  useEffect(() => {
    if (!lesson) return;

    const onKey = (e) => {
      if (e.key === "Escape") closeLesson();
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lesson]);

  async function refresh() {
    setLoading(true);

    try {
      const [items, status] = await Promise.all([
        api.projects(),
        api.health()
      ]);

      setProjects(items);
      setHealth(status.status === "ok" ? "connected" : "offline");
      setError("");
    } catch (e) {
      setHealth("offline");
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    uploadFile(file);
  }

  async function uploadFile(file) {
    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Please select a PDF file.");
      return;
    }

    setUploading(true);
    setError("");
    setNotice("");

    let created = null;

    try {
      // First upload the PDF and immediately show it in the project list.
      created = await api.upload(file);
      setProjects((old) => [created, ...old]);

      // Analysis also extracts the document text and builds its RAG index
      // on the backend, so newly uploaded PDFs become ready for AI questions.
      setNotice(
        `Uploaded ${created.original_filename}. Starting AI analysis and RAG indexing...`
      );
      setAnalyzing(created.id);

      const updated = await api.analyze(created.id);
      setProjects((old) =>
        old.map((project) => (project.id === created.id ? updated : project))
      );

      if (updated.rag_status === "ready") {
        setNotice(
          `PDF analyzed successfully! ${updated.rag_chunk_count ?? 0} RAG chunks are ready for AI questions.`
        );
      } else {
        setNotice(
          `PDF analysis completed, but RAG indexing status is: ${updated.rag_status || "unknown"}.`
        );
      }
    } catch (e) {
      // If upload succeeded but analysis failed, keep the uploaded project
      // visible so the user can retry with its existing Analyze PDF action.
      setError(
        created
          ? `PDF uploaded, but automatic analysis failed: ${e.message}`
          : e.message
      );
    } finally {
      setUploading(false);
      setAnalyzing("");
    }
  }

  async function analyze(id) {
    setAnalyzing(id);
    setError("");
    setNotice("");

    try {
      const updated = await api.analyze(id);
      setProjects((old) => old.map((p) => (p.id === id ? updated : p)));
      setNotice("AI topic analysis completed.");
    } catch (e) {
      setError(e.message);
    } finally {
      setAnalyzing("");
    }
  }

  async function deleteProject(id, title) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${title}"? This will permanently delete the PDF and its generated videos.`
    );

    if (!confirmed) return;

    setDeleting(id);
    setError("");
    setNotice("");

    try {
      await api.deleteProject(id);
      setProjects((old) => old.filter((p) => p.id !== id));

      if (lessonProjectId === id) closeLesson();

      setNotice(`"${title}" was deleted successfully.`);
    } catch (e) {
      setError(e.message);
    } finally {
      setDeleting("");
    }
  }

  async function generateLesson(projectId, topicIndex, title) {
    setLessonLoading(`${projectId}-${topicIndex}`);

    setLesson(null);
    setStoryboard(null);
    setStoryboardError("");

    // Reset the PDF question-answering panel for the new lesson.
    setQuestion("");
    setAskResult(null);
    setAskError("");

    setLessonTitle(title);
    setLessonProjectId(projectId);
    setLessonTopicIndex(topicIndex);

    setAudioUrl("");
    setAudioError("");
    setVideoUrl("");
    setVideoError("");

    setError("");
    setNotice("");
    setTab("overview");

    try {
      setLesson(await api.generateLesson(projectId, topicIndex));
    } catch (e) {
      setError(e.message);
    } finally {
      setLessonLoading("");
    }
  }

  // Ask a question using the PDF's stored document chunks.
  async function askAIQuestion(event) {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    if (!trimmedQuestion) {
      setAskError("Please enter a question.");
      return;
    }

    if (!lessonProjectId) {
      setAskError("No project is currently selected.");
      return;
    }

    setAskLoading(true);
    setAskError("");
    setAskResult(null);

    try {
      const result = await api.askQuestion(
        lessonProjectId,
        trimmedQuestion
      );

      setAskResult(result);
    } catch (e) {
      setAskError(e.message);
    } finally {
      setAskLoading(false);
    }
  }

  async function generateLessonAudio() {
    if (!lesson?.teacher_script) {
      setAudioError("Teacher narration is not available.");
      return;
    }

    setAudioLoading(true);
    setAudioError("");
    setError("");

    try {
      const blob = await api.generateAudio(
        lessonProjectId,
        lessonTopicIndex,
        lesson.teacher_script
      );

      setAudioUrl(URL.createObjectURL(blob));
    } catch (e) {
      setAudioError(e.message);
    } finally {
      setAudioLoading(false);
    }
  }

  async function generateStoryboard() {
    if (!lesson?.teacher_script) {
      setStoryboardError("Please generate a lesson with teacher narration first.");
      return;
    }

    setStoryboardLoading(true);
    setStoryboardError("");
    setStoryboard(null);
    setVideoUrl("");
    setVideoError("");
    setError("");

    try {
      const result = await api.generateStoryboard(
        lessonProjectId,
        lessonTopicIndex,
        lesson
      );

      if (!result.scenes || !Array.isArray(result.scenes)) {
        throw new Error("The storyboard response does not contain a scenes list.");
      }

      setStoryboard(result);
      setNotice("Your video storyboard was generated successfully.");
    } catch (e) {
      setStoryboardError(e.message);
    } finally {
      setStoryboardLoading(false);
    }
  }

  // Renders the final MP4 from the saved storyboard.
  async function generateVideo() {
    if (!storyboard?.scenes?.length) {
      setVideoError("Please generate a storyboard first.");
      return;
    }

    setVideoLoading(true);
    setVideoError("");
    setVideoUrl("");
    setError("");
    setNotice("");

    try {
      const blob = await api.generateVideo(
        lessonProjectId,
        lessonTopicIndex
      );

      if (!blob || blob.size === 0) {
        throw new Error("The generated video file is empty.");
      }

      if (!blob.type.startsWith("video/") && blob.type !== "application/octet-stream") {
        throw new Error("The server did not return a valid video file.");
      }

      setVideoUrl(URL.createObjectURL(blob));
      setNotice("Your educational video was generated successfully.");
    } catch (e) {
      setVideoError(e.message);
    } finally {
      setVideoLoading(false);
    }
  }

  // Builds the storyboard in the background, then renders the final video.
  async function generateVideoTeaching() {
    if (!lesson?.teacher_script) {
      setVideoError("Please generate a lesson with teacher narration first.");
      return;
    }

    setStoryboardLoading(true);
    setVideoLoading(false);

    setStoryboardError("");
    setVideoError("");
    setStoryboard(null);
    setVideoUrl("");
    setError("");
    setNotice("");

    try {
      const result = await api.generateStoryboard(
        lessonProjectId,
        lessonTopicIndex,
        lesson
      );

      if (!Array.isArray(result?.scenes) || result.scenes.length === 0) {
        throw new Error("The video plan could not be generated. Please try again.");
      }

      setStoryboard(result);
      setStoryboardLoading(false);
      setVideoLoading(true);

      const blob = await api.generateVideo(
        lessonProjectId,
        lessonTopicIndex
      );

      if (!blob || blob.size === 0) {
        throw new Error("The generated video file is empty.");
      }

      if (!blob.type.startsWith("video/") && blob.type !== "application/octet-stream") {
        throw new Error("The server did not return a valid video file.");
      }

      setVideoUrl(URL.createObjectURL(blob));
      setNotice("Your educational video is ready!");
    } catch (e) {
      setVideoError(e.message);
    } finally {
      setStoryboardLoading(false);
      setVideoLoading(false);
    }
  }

  function closeLesson() {
    setLesson(null);
    setStoryboard(null);
    setStoryboardError("");

    setAudioUrl("");
    setAudioError("");

    setVideoUrl("");
    setVideoError("");

    // Clear previous PDF questions and answers.
    setQuestion("");
    setAskResult(null);
    setAskError("");
    setAskLoading(false);
  }

  function go(next) {
    closeLesson();

    if (window.location.hash.slice(1) === next) {
      setView(next);
    } else {
      window.location.hash = next;
    }
  }

  const topicCount = projects.reduce(
    (n, p) => n + (p.topics?.length || 0),
    0
  );

  const analyzedCount = projects.filter(
    (p) => p.status === "analyzed"
  ).length;

  const totalScenes = projects.reduce(
    (n, p) =>
      n + (p.topics || []).reduce(
        (c, t) => c + (t.storyboard?.scenes?.length || 0),
        0
      ),
    0
  );

  const busy = storyboardLoading || videoLoading;

  const cardProps = {
    analyzing,
    deleting,
    lessonLoading,
    analyze,
    deleteProject,
    generateLesson
  };

  const pickFile = () => fileInput.current?.click();

  const projectList = (items) =>
    loading ? (
      <div className="empty">
        <LoaderCircle className="spin" />
        Loading projects...
      </div>
    ) : items.length === 0 ? (
      <div className="empty">
        <span className="empty-icon"><CloudUpload /></span>
        <h3>Your first lesson starts here</h3>
        <p>Upload a PDF to create a project. Then run AI analysis to discover its topics.</p>
        <button className="primary" onClick={pickFile}>
          <UploadCloud />Upload your first PDF
        </button>
      </div>
    ) : (
      <div className="project-list">
        {items.map((p) => (
          <ProjectCard key={p.id} p={p} {...cardProps} />
        ))}
      </div>
    );

  const library = projects.flatMap((p) =>
    (p.topics || [])
      .map((t, i) => ({ p, t, i }))
      .filter((x) => x.t.storyboard?.scenes?.length)
  );

  if (view === "home") return <LandingPage />;

  return (
    <div className="shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => go("dashboard")}>
          <span className="brand-icon"><GraduationCap /></span>
          eduvision<span className="brand-ai">.ai</span>
        </button>

        <div className="nav-caption">WORKSPACE</div>

        {Object.entries(VIEWS).map(([key, { label, icon: Icon }]) => (
          <button
            key={key}
            className={`nav-link ${view === key && !lesson ? "active" : ""}`}
            onClick={() => go(key)}
          >
            <Icon />{label}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="promo">
            <Sparkles />
            <b>Your AI classroom</b>
            <p>Turn study material into lessons students can watch and understand.</p>
          </div>

          <div className="profile">
            <span className="profile-avatar">E</span>
            <span>
              <b>EduVision workspace</b>
              <small>Starter environment</small>
            </span>
          </div>
        </div>
      </aside>

      <main
        className={`main ${dragging ? "dragging" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setDragging(false);
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          uploadFile(e.dataTransfer.files?.[0]);
        }}
      >
        {dragging && (
          <div className="drop-overlay">
            <CloudUpload />
            <b>Drop your PDF to create a lesson</b>
          </div>
        )}

        <header className="topbar">
          <div className="crumb">
            Workspace <ChevronRight />
            <b>{VIEWS[view].label}</b>
            {lesson && <><ChevronRight /><b>Lesson</b></>}
          </div>

          <div className="top-actions">
            <span className={`connection ${health}`}>
              <i />API {health}
            </span>

            <button className="refresh" onClick={refresh} title="Refresh">
              <RefreshCw />
            </button>

            <button className="primary compact" onClick={pickFile} disabled={uploading}>
              {uploading ? <LoaderCircle className="spin" /> : <Plus />}
              {uploading ? "Processing..." : "New lesson"}
            </button>
          </div>
        </header>

        <input
          ref={fileInput}
          hidden
          type="file"
          accept="application/pdf,.pdf"
          onChange={upload}
        />

        {error && <div className="alert error">{error}</div>}

        {notice && (
          <div className="alert success">
            <CheckCircle2 />{notice}
          </div>
        )}

        {lesson ? (
          <section className="lesson-page">
            <div className="lp-head">
              <button className="back-link" onClick={closeLesson}>
                <ArrowLeft /> Back to {VIEWS[view].label.toLowerCase()}
              </button>

              <div className="eyebrow">
                <Sparkles /> AI TEACHER LESSON
              </div>

              <h1>{lesson.topic_title || lessonTitle}</h1>
            </div>

            <div className="lp-grid">
              <div className="lp-stage">
                <div className={`player ${videoUrl ? "ready" : ""}`}>
                  {videoUrl ? (
                    <video
                      className="player-video"
                      controls
                      playsInline
                      preload="metadata"
                      src={videoUrl}
                    >
                      Your browser does not support video playback.
                    </video>
                  ) : (
                    <div className="player-empty">
                      <span className="player-glyph"><PlayCircle /></span>
                      <h3>Watch this topic as an animated lesson</h3>
                      <p>A teacher-led video is planned and rendered automatically.</p>

                      <button
                        className="primary"
                        onClick={generateVideoTeaching}
                        disabled={busy || !lesson.teacher_script}
                      >
                        {busy ? <LoaderCircle className="spin" /> : <Video />}
                        {storyboardLoading
                          ? "Preparing your video..."
                          : videoLoading
                            ? "Generating your video..."
                            : "Generate video lesson"}
                      </button>
                    </div>
                  )}
                </div>

                {videoError && <div className="alert error">{videoError}</div>}
                {storyboardError && <div className="alert error">{storyboardError}</div>}

                {videoUrl && (
                  <div className="player-actions">
                    <button
                      className="secondary"
                      onClick={generateVideoTeaching}
                      disabled={busy}
                    >
                      <RefreshCw />Generate again
                    </button>

                    <a
                      className="secondary"
                      href={videoUrl}
                      download={`eduvision-${lessonTitle.replace(/[^a-z0-9]/gi, "-")}.mp4`}
                    >
                      <Download />Download MP4
                    </a>
                  </div>
                )}

                {lesson.teacher_script && (
                  <div className="panel">
                    <div className="panel-head">
                      <h3><Mic /> Teacher narration</h3>

                      <button
                        className="secondary"
                        onClick={generateLessonAudio}
                        disabled={audioLoading}
                      >
                        {audioLoading
                          ? <LoaderCircle className="spin" />
                          : <Mic />}
                        {audioLoading
                          ? "Generating voice..."
                          : audioUrl
                            ? "Regenerate voice"
                            : "Generate voice"}
                      </button>
                    </div>

                    {audioError && <div className="alert error">{audioError}</div>}

                    {audioUrl && (
                      <audio controls preload="metadata" src={audioUrl}>
                        Your browser does not support audio playback.
                      </audio>
                    )}

                    <details className="script">
                      <summary>Read the script</summary>
                      <p className="lesson-text">{lesson.teacher_script}</p>
                    </details>
                  </div>
                )}
              </div>

              <aside className="lp-side">
                <div className="tabs" role="tablist">
                  {TABS.map(([k, label]) => (
                    <button
                      key={k}
                      role="tab"
                      aria-selected={tab === k}
                      className={tab === k ? "on" : ""}
                      onClick={() => setTab(k)}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="tab-body">
                  {tab === "overview" && (
                    <>
                      {lesson.introduction && (
                        <>
                          <h4>Introduction</h4>
                          <p>{lesson.introduction}</p>
                        </>
                      )}

                      {lesson.recap && (
                        <>
                          <h4>Recap</h4>
                          <p>{lesson.recap}</p>
                        </>
                      )}
                    </>
                  )}

                  {tab === "learn" && (
                    <>
                      {lesson.explanation && (
                        <>
                          <h4>Explanation</h4>
                          <p className="lesson-text">{lesson.explanation}</p>
                        </>
                      )}

                      {lesson.examples?.length > 0 && (
                        <>
                          <h4>Examples</h4>
                          <ul>
                            {lesson.examples.map((x, i) => (
                              <li key={i}>{x}</li>
                            ))}
                          </ul>
                        </>
                      )}
                    </>
                  )}

                  {tab === "points" && (
                    lesson.key_points?.length > 0 ? (
                      <ul className="points">
                        {lesson.key_points.map((x, i) => (
                          <li key={i}>{x}</li>
                        ))}
                      </ul>
                    ) : (
                      <p>No key points for this lesson.</p>
                    )
                  )}

                  {tab === "quiz" && (
                    lesson.quiz?.length > 0 ? (
                      lesson.quiz.map((q, i) => (
                        <div className="quiz-item" key={i}>
                          <b>{i + 1}. {q.question}</b>
                          <details>
                            <summary>Reveal answer</summary>
                            <p>{q.answer}</p>
                          </details>
                        </div>
                      ))
                    ) : (
                      <p>No quiz for this lesson.</p>
                    )
                  )}
                </div>

                {/* AI PDF Question Answering */}
                <div className="ask-ai-panel">
                  <div className="ask-ai-heading">
                    <span className="ask-ai-icon">
                      <BrainCircuit />
                    </span>

                    <div>
                      <h3>Ask AI about this PDF</h3>
                      <p>Ask questions and get answers grounded in your document.</p>
                    </div>
                  </div>

                  <form onSubmit={askAIQuestion}>
                    <textarea
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="e.g. What is the role of chlorophyll in photosynthesis?"
                      rows={3}
                      maxLength={2000}
                      disabled={askLoading}
                    />

                    <button
                      className="primary ask-ai-button"
                      type="submit"
                      disabled={askLoading || !question.trim()}
                    >
                      {askLoading
                        ? <LoaderCircle className="spin" />
                        : <Sparkles />}
                      {askLoading ? "Thinking..." : "Ask AI"}
                    </button>
                  </form>

                  {askError && (
                    <div className="alert error ask-ai-error">
                      {askError}
                    </div>
                  )}

                  {askResult && (
                    <div className="ask-ai-answer">
                      <div className="ask-ai-answer-heading">
                        <Sparkles />
                        <b>AI Teacher's Answer</b>
                      </div>

                      <p>{askResult.answer}</p>

                      {askResult.source_pages?.length > 0 && (
                        <div className="source-pages">
                          <FileText />
                          <span>
                            Source pages:{" "}
                            {askResult.source_pages.join(", ")}
                          </span>
                        </div>
                      )}

                      {askResult.insufficient_context && (
                        <div className="ask-ai-warning">
                          The PDF does not contain enough information
                          to answer this question confidently.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </aside>
            </div>
          </section>
        ) : (
          <>
            {view === "dashboard" && (
              <>
                <section className="welcome">
                  <div>
                    <div className="eyebrow">
                      <Sparkles /> YOUR AI-POWERED LEARNING STUDIO
                    </div>
                    <h1>Make learning come alive.</h1>
                    <p>Upload a PDF and turn its topics into clear, engaging video lessons.</p>
                  </div>
                </section>

                <section className="stats">
                  <Stat
                    icon={<FileText />}
                    value={projects.length}
                    label="PDF projects"
                    hint="Uploaded documents"
                  />

                  <Stat
                    icon={<BrainCircuit />}
                    value={analyzedCount}
                    label="Analyzed projects"
                    hint="Ready with detected topics"
                  />

                  <Stat
                    icon={<BookOpen />}
                    value={topicCount}
                    label="Topics detected"
                    hint="Across all projects"
                  />

                  <Stat
                    icon={<Video />}
                    value={totalScenes}
                    label="Storyboard scenes"
                    hint="Planned video scenes"
                  />
                </section>

                <section className="columns">
                  <div>
                    <div className="section-title">
                      <div>
                        <h2>Recent projects</h2>
                        <p>Pick up where you left off.</p>
                      </div>

                      <button className="link-button" onClick={() => go("projects")}>
                        View all <ChevronRight />
                      </button>
                    </div>

                    {projectList(projects.slice(0, 3))}
                  </div>

                  <aside className="right-column">
                    <div className="workflow">
                      <div className="workflow-head">
                        <span><Clapperboard /></span>
                        <small>HOW IT WORKS</small>
                      </div>

                      <h3>From PDF to teacher-led video</h3>
                      <p>Your workflow, from document to individual topic lessons.</p>

                      <Step n="01" title="Upload PDF" text="Add your textbook or notes." />
                      <Step n="02" title="Discover topics" text="AI organizes chapters and concepts." />
                      <Step n="03" title="Create lessons" text="Generate scripts, slides and voice." />
                      <Step
                        n="04"
                        title="Watch video lessons"
                        text="Generate an animated teacher-led video for each topic."
                        last
                      />
                    </div>

                    <div className="tip">
                      <Sparkles />
                      <div>
                        <b>Pro tip</b>
                        <p>Start with a short, text-based PDF while testing the analysis pipeline.</p>
                      </div>
                    </div>
                  </aside>
                </section>
              </>
            )}

            {view === "projects" && (
              <section className="page">
                <div className="section-title">
                  <div>
                    <h2>My projects</h2>
                    <p>Manage PDFs and prepare them for video lessons.</p>
                  </div>

                  <label className="search">
                    <Search />
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search projects"
                    />
                  </label>
                </div>

                {projectList(
                  projects.filter((p) =>
                    `${p.title} ${p.original_filename}`
                      .toLowerCase()
                      .includes(query.trim().toLowerCase())
                  )
                )}
              </section>
            )}

            {view === "library" && (
              <section className="page">
                <div className="section-title">
                  <div>
                    <h2>Video library</h2>
                    <p>Topics with a planned video, ready to open as lessons.</p>
                  </div>
                </div>

                {library.length === 0 ? (
                  <div className="empty">
                    <span className="empty-icon"><Film /></span>
                    <h3>No videos yet</h3>
                    <p>Open a topic from My projects and generate its video lesson. It will appear here.</p>
                    <button className="primary" onClick={() => go("projects")}>
                      Go to my projects
                    </button>
                  </div>
                ) : (
                  <div className="library-grid">
                    {library.map(({ p, t, i }) => (
                      <button
                        className="lib-card"
                        key={`${p.id}-${i}`}
                        onClick={() => generateLesson(p.id, i, t.title)}
                      >
                        <span className="lib-thumb"><PlayCircle /></span>
                        <b>{t.title}</b>
                        <small>
                          {p.title} · {t.storyboard.scenes.length} scenes
                        </small>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}

        {analyzing && <OperationLoader type="analysis" />}
        {lessonLoading && <OperationLoader type="lesson" />}
        {storyboardLoading && <OperationLoader type="video-plan" />}
        {videoLoading && <OperationLoader type="video-render" />}

        <footer>
          EduVision AI <span>·</span> Building a smarter way to learn.
        </footer>
      </main>
    </div>
  );
}

function ProjectCard({
  p,
  analyzing,
  deleting,
  lessonLoading,
  analyze,
  deleteProject,
  generateLesson
}) {
  return (
    <article className="project">
      <span className="pdf-icon"><FileText /></span>

      <div className="project-details">
        <h3>{p.title}</h3>
        <p>
          {p.original_filename} · {p.page_count ?? "?"} pages · {dateLabel(p.created_at)}
        </p>

        <div className="project-meta">
          <span className={`pill ${p.status}`}>
            {p.status.replaceAll("_", " ")}
          </span>

          {p.topics?.length > 0 && (
            <span>{p.topics.length} topics detected</span>
          )}
        </div>

        <div className="project-actions">
          <button
            className="secondary"
            disabled={
              analyzing === p.id ||
              deleting === p.id ||
              p.status === "analyzed"
            }
            onClick={() => analyze(p.id)}
          >
            {analyzing === p.id
              ? <LoaderCircle className="spin" />
              : <WandSparkles />}

            {p.status === "analyzed" ? "Analyzed" : "Analyze PDF"}
          </button>

          <button
            className="secondary delete-button"
            disabled={deleting === p.id || analyzing === p.id}
            onClick={() => deleteProject(p.id, p.title)}
          >
            {deleting === p.id
              ? <LoaderCircle className="spin" />
              : <Trash2 />}

            {deleting === p.id ? "Deleting..." : "Delete PDF"}
          </button>
        </div>

        {p.topics?.length > 0 && (
          <div className="topic-list">
            <h4>Topics</h4>

            {p.topics.map((topic, index) => (
              <div className="topic-item" key={index}>
                <span className="topic-name">
                  {index + 1}. {topic.title}
                </span>

                <button
                  className="secondary"
                  disabled={
                    lessonLoading === `${p.id}-${index}` ||
                    deleting === p.id
                  }
                  onClick={() => generateLesson(p.id, index, topic.title)}
                >
                  {lessonLoading === `${p.id}-${index}`
                    ? <LoaderCircle className="spin" />
                    : <BookOpen />}

                  {lessonLoading === `${p.id}-${index}`
                    ? "Teaching..."
                    : "Teach me"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

function OperationLoader({ type }) {
  const content = {
    analysis: {
      eyebrow: "PDF ANALYSIS",
      title: "Understanding your study material",
      description: "EduVision AI is reading your PDF, identifying important concepts and organizing topics into a clear learning path.",
      icon: FileText,
      note: "Larger PDFs may take a little longer. Keep this page open."
    },

    lesson: {
      eyebrow: "LESSON GENERATION",
      title: "Your personal lesson is taking shape",
      description: "Your AI teacher is preparing the explanation, examples, key points, recap and a quick quiz for this topic.",
      icon: BookOpen,
      note: "Your lesson will appear here automatically when it is ready."
    },

    "video-plan": {
      eyebrow: "VIDEO PREPARATION",
      title: "Planning your animated lesson",
      description: "Your AI teacher is arranging the narration and visual scenes before the animation is rendered.",
      icon: Clapperboard,
      note: "This is the planning stage. The storyboard stays behind the scenes."
    },

    "video-render": {
      eyebrow: "VIDEO CREATION",
      title: "Your AI teacher is creating the video",
      description: "The scenes are being animated, narration is being prepared and the final video is being assembled.",
      icon: Film,
      note: "This can take several minutes. Please keep this tab open until the video is ready."
    }
  };

  const item = content[type] || content.lesson;
  const Icon = item.icon;

  return (
    <div
      className="operation-loader-overlay"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="operation-loader-card">
        <div className="operation-loader-brand">
          <span className="operation-loader-brand-icon">
            <GraduationCap />
          </span>

          <span>eduvision<span>.ai</span></span>
        </div>

        <div className="operation-loader-visual">
          <div className="operation-loader-orbit operation-loader-orbit-one" />
          <div className="operation-loader-orbit operation-loader-orbit-two" />
          <div className="operation-loader-icon"><Icon /></div>
          <span className="operation-loader-spark spark-one"><Sparkles /></span>
          <span className="operation-loader-spark spark-two"><Sparkles /></span>
        </div>

        <span className="operation-loader-eyebrow">{item.eyebrow}</span>
        <h2>{item.title}</h2>
        <p className="operation-loader-description">{item.description}</p>

        <div className="operation-loader-track" aria-hidden="true">
          <span />
        </div>

        <div className="operation-loader-wait">
          <LoaderCircle className="spin" />
          <span>Working on it</span>
          <span className="operation-loader-dots">
            <i /><i /><i />
          </span>
        </div>

        <p className="operation-loader-note">{item.note}</p>
      </div>
    </div>
  );
}

function Stat({ icon, value, label, hint }) {
  return (
    <article className="stat">
      <span>{icon}</span>
      <strong>{value}</strong>
      <b>{label}</b>
      <small>{hint}</small>
    </article>
  );
}

function Step({ n, title, text, last }) {
  return (
    <div className={`step ${last ? "last" : ""}`}>
      <span>{n}</span>
      <div>
        <b>{title}</b>
        <p>{text}</p>
      </div>
    </div>
  );
}
