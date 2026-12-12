import { useEffect, useRef, useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BrainCircuit,
  Check,
  CircleHelp,
  FileText,
  GraduationCap,
  Play,
  Sparkles,
  Video
} from "lucide-react";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform
} from "motion/react";
import LearningScene from "../learning/LearningScene";
import "../../landing.css";
import "../../landing-experience.css";

const features = [
  {
    number: "01",
    icon: FileText,
    title: "Start with your material",
    text: "Bring in a course PDF, textbook chapter or class notes. Your learning flow starts with what you already have.",
    className: "feature-card--pdf"
  },
  {
    number: "02",
    icon: BrainCircuit,
    title: "Find the structure",
    text: "EduVision identifies the key topics and turns a long document into a clear path through the subject.",
    className: "feature-card--topics"
  },
  {
    number: "03",
    icon: Video,
    title: "Learn by watching",
    text: "Explore teacher-led video lessons built around one topic at a time.",
    className: "feature-card--video"
  },
  {
    number: "04",
    icon: CircleHelp,
    title: "Check what stuck",
    text: "Review key points, ask questions about your document and test your understanding with a quiz.",
    className: "feature-card--quiz"
  }
];

const steps = [
  {
    number: "01",
    title: "Add a study PDF",
    text: "Upload a class handout, chapter or set of notes to your workspace.",
    icon: FileText,
    label: "YOUR MATERIAL"
  },
  {
    number: "02",
    title: "Get a clear outline",
    text: "EduVision organizes the document into topics you can explore one by one.",
    icon: BrainCircuit,
    label: "ORGANIZED TOPICS"
  },
  {
    number: "03",
    title: "Learn, then review",
    text: "Follow a guided lesson, revisit key points and check your understanding.",
    icon: BookOpen,
    label: "A COMPLETE STUDY LOOP"
  }
];

const capabilities = [
  "PDF understanding",
  "Organized topics",
  "AI explanations",
  "Teacher-led video",
  "Key point review",
  "Document Q&A",
  "Topic quizzes"
];

const topicFormats = [
  ["01", "Overview"],
  ["02", "Lesson"],
  ["03", "Key points"],
  ["04", "Quiz"]
];

function StudyFormatCount() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reducedMotion = useReducedMotion();
  const count = useMotionValue(0);
  const rounded = useTransform(count, (value) => String(Math.round(value)).padStart(2, "0"));

  useEffect(() => {
    if (!inView) return undefined;
    if (reducedMotion) {
      count.set(4);
      return undefined;
    }
    const controls = animate(count, 4, { duration: 1.1, ease: "easeOut" });
    return () => controls.stop();
  }, [count, inView, reducedMotion]);

  return (
    <div className="topic-format-stat" ref={ref}>
      <motion.span>{rounded}</motion.span>
      <p>study formats<br />per topic</p>
    </div>
  );
}

function Header() {
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (value) => {
    setScrolled(value > 24);
  });

  return (
    <motion.header
      className={`experience-header${scrolled ? " is-scrolled" : ""}`}
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <a className="experience-brand" href="#home" aria-label="EduVision home">
        <span className="experience-brand-mark"><GraduationCap /></span>
        <span>eduvision<span className="experience-brand-ai">.ai</span></span>
      </a>
      <nav className="experience-nav" aria-label="Main navigation">
        <a href="#features">What you can do</a>
        <a href="#how-it-works">How it works</a>
        <a className="experience-nav-cta" href="#dashboard">
          Open workspace <ArrowUpRight />
        </a>
      </nav>
    </motion.header>
  );
}

function ProcessVisual({ activeStep }) {
  const Icon = steps[activeStep].icon;

  return (
    <div className={`process-visual process-visual--step-${activeStep + 1}`}>
      <div className="process-orbit process-orbit--outer" />
      <div className="process-orbit process-orbit--inner" />
      <div className="process-paper process-paper--back" />
      <motion.div
        className="process-paper process-paper--front"
        animate={{
          rotateY: activeStep === 0 ? -15 : activeStep === 1 ? 8 : -4,
          rotateX: activeStep === 2 ? 10 : 2,
          y: activeStep === 1 ? -14 : 0
        }}
        transition={{ type: "spring", stiffness: 90, damping: 18 }}
      >
        <div className="process-visual-topline">
          <span>EDUVISION / STUDY FLOW</span>
          <span>0{activeStep + 1}</span>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            className="process-visual-content"
            key={activeStep}
            initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, filter: "blur(5px)" }}
            transition={{ duration: 0.28 }}
          >
            <span className="process-visual-icon"><Icon /></span>
            <span className="process-visual-label">{steps[activeStep].label}</span>
            <strong>{steps[activeStep].title}</strong>
            <div className="process-visual-lines"><i /><i /><i /></div>
            <span className="process-visual-check"><Check /> Ready to explore</span>
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <span className="process-visual-caption">ONE DOCUMENT, A CLEARER WAY FORWARD</span>
    </div>
  );
}

export default function LandingPage() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <div className="eduvision-experience" id="home">
      <Header />

      <main>
        <section className="experience-hero" aria-labelledby="experience-title">
          <div className="experience-hero-grid">
            <motion.div
              className="experience-hero-copy"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="experience-eyebrow"><span /> YOUR STUDY SPACE, REIMAGINED</p>
              <h1 id="experience-title">
                Make a lesson
                <span>of your <em>study notes.</em></span>
              </h1>
              <p className="experience-hero-intro">
                Turn course PDFs into organized topics, clear explanations
                and teacher-led video lessons.
              </p>
              <div className="experience-hero-actions">
                <motion.a
                  className="experience-button experience-button--primary"
                  href="#dashboard"
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Open your workspace <ArrowRight />
                </motion.a>
                <a className="experience-text-link" href="#how-it-works">
                  See how it works <ArrowDownRight />
                </a>
              </div>
              <div className="experience-proof-line">
                <span className="proof-dot" />
                Start with the study material you already have
              </div>
            </motion.div>

            <motion.div
              className="experience-hero-scene"
              initial={{ opacity: 0, scale: 0.94, rotateY: -7 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              transition={{ duration: 1, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="hero-scene-glow" />
              <span className="hero-scene-tag hero-scene-tag--pdf"><FileText /> PDF IN</span>
              <span className="hero-scene-tag hero-scene-tag--topics"><Sparkles /> TOPICS FOUND</span>
              <span className="hero-scene-tag hero-scene-tag--lesson"><Play /> LESSON READY</span>
              <LearningScene compact />
            </motion.div>
          </div>
          <a className="experience-scroll-cue" href="#features" aria-label="Scroll to features">
            <span>SCROLL TO EXPLORE</span><i />
          </a>
        </section>

        <section className="experience-features section-wrap" id="features">
          <div className="section-intro">
            <p className="experience-eyebrow"><span /> THE STUDY WORKSPACE</p>
            <h2>Everything you need to move from <em>reading</em> to understanding.</h2>
            <p>One familiar starting point. A more focused way to work through what you are learning.</p>
          </div>
          <div className="feature-bento">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.article
                  className={`feature-card ${feature.className}`}
                  key={feature.number}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.6, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -7, rotateX: 2, rotateY: index % 2 ? -1.5 : 1.5 }}
                >
                  <div className="feature-card-top">
                    <span>{feature.number} / 04</span>
                    <Icon />
                  </div>
                  <div className="feature-card-copy">
                    <h3>{feature.title}</h3>
                    <p>{feature.text}</p>
                  </div>
                  <span className="feature-card-orb" />
                </motion.article>
              );
            })}
          </div>
        </section>

        <section className="experience-process" id="how-it-works">
          <div className="section-wrap process-heading">
            <p className="experience-eyebrow"><span /> FROM PDF TO LESSON</p>
            <h2>A clear path through<br /><em>course material.</em></h2>
            <p>Each step builds on the one before, so you can spend less time sorting notes and more time learning.</p>
          </div>
          <div className="process-story section-wrap">
            <div className="process-sticky">
              <ProcessVisual activeStep={activeStep} />
            </div>
            <div className="process-steps">
              {steps.map((step, index) => (
                <motion.article
                  className={`process-step${activeStep === index ? " is-active" : ""}`}
                  key={step.number}
                  onViewportEnter={() => setActiveStep(index)}
                  viewport={{ amount: 0.55 }}
                >
                  <span className="process-step-number">{step.number}</span>
                  <div>
                    <p className="process-step-kicker">{step.label}</p>
                    <h3>{step.title}</h3>
                    <p className="process-step-copy">{step.text}</p>
                  </div>
                  <ArrowRight className="process-step-arrow" />
                </motion.article>
              ))}
              <a className="process-workspace-link" href="#dashboard">
                Try it with your own PDF <ArrowUpRight />
              </a>
            </div>
          </div>
        </section>

        <section className="experience-topic-formats section-wrap">
          <div className="topic-formats-heading">
            <p className="experience-eyebrow"><span /> INSIDE EVERY TOPIC</p>
            <h2>One topic.<br /><em>Four ways to learn.</em></h2>
            <StudyFormatCount />
          </div>
          <div className="topic-formats-grid">
            {topicFormats.map(([number, title], index) => (
              <motion.div
                className="topic-format"
                key={number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <span>{number}</span>
                <strong>{title}</strong>
                <i />
              </motion.div>
            ))}
          </div>
        </section>

        <section className="experience-capabilities">
          <div className="section-wrap capability-heading">
            <p className="experience-eyebrow"><span /> BUILT AROUND HOW YOU LEARN</p>
            <h2>One document.<br /><em>More ways to understand.</em></h2>
          </div>
          <div className="capability-marquee" aria-label="EduVision learning tools">
            <div className="capability-track">
              {[...capabilities, ...capabilities].map((item, index) => (
                <span key={`${item}-${index}`}>
                  <i />{item}
                </span>
              ))}
            </div>
          </div>
          <div className="section-wrap capability-note">
            <div><b>01</b><span>Upload</span></div>
            <div><b>02</b><span>Understand</span></div>
            <div><b>03</b><span>Practice</span></div>
            <div><b>04</b><span>Remember</span></div>
          </div>
        </section>

        <section className="experience-cta section-wrap">
          <div className="cta-aurora" />
          <div className="cta-content">
            <p className="experience-eyebrow"><span /> YOUR NEXT STUDY SESSION</p>
            <h2>Begin with one PDF.<br /><em>Build from there.</em></h2>
            <p>Bring your material into EduVision and find a clearer way to learn it.</p>
            <motion.a
              className="experience-button experience-button--primary"
              href="#dashboard"
              whileHover={{ y: -3, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Open EduVision <ArrowRight />
            </motion.a>
          </div>
          <div className="cta-decoration" aria-hidden="true">
            <span><GraduationCap /></span>
            <i /><i /><i />
          </div>
        </section>
      </main>

      <footer className="experience-footer section-wrap">
        <a className="experience-brand" href="#home">
          <span className="experience-brand-mark"><GraduationCap /></span>
          <span>eduvision<span className="experience-brand-ai">.ai</span></span>
        </a>
        <p>Study material, made teachable.</p>
        <a href="#dashboard">Go to workspace <ArrowUpRight /></a>
      </footer>
    </div>
  );
}
