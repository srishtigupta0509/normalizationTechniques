import { useState, useEffect, useCallback, useRef } from "react";
import PipelineControls from "./components/PipelineControls.jsx";
import StepCard from "./components/StepCard.jsx";
import StatsBar from "./components/StatsBar.jsx";

const DEFAULT_TEXT =
  "She doesn't realize that 42 birds flew over the <b>beautiful</b> garden yesterday! Visit https://example.com for more info.";

const ALL_STEPS = [
  { id: "lowercase",           label: "Lowercase" },
  { id: "remove_urls",         label: "Remove URLs & HTML" },
  { id: "expand_contractions", label: "Expand Contractions" },
  { id: "remove_numbers",      label: "Remove Numbers" },
  { id: "remove_punctuation",  label: "Remove Punctuation" },
  { id: "tokenize",            label: "Tokenize" },
  { id: "remove_stopwords",    label: "Remove Stopwords" },
  { id: "stem",                label: "Stemming (Porter)" },
  { id: "lemmatize",           label: "Lemmatization (WordNet)" },
];

export default function App() {
  const [text, setText] = useState(DEFAULT_TEXT);
  const [activeSteps, setActiveSteps] = useState(
    new Set(ALL_STEPS.map((s) => s.id))
  );
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);

  const fetchNormalization = useCallback(async (inputText, steps) => {
    if (!inputText.trim() || steps.size === 0) {
      setResult(null);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/normalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: inputText, steps: [...steps] }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      // backend not reachable — show nothing silently
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(
      () => fetchNormalization(text, activeSteps),
      320
    );
    return () => clearTimeout(debounceRef.current);
  }, [text, activeSteps, fetchNormalization]);

  const toggleStep = (id) => {
    setActiveSteps((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const orderedActive = ALL_STEPS.filter((s) => activeSteps.has(s.id));

  return (
    <>
      <header className="header">
        <div className="header-icon">🔬</div>
        <div>
          <div className="header-title">Text Normalization Lab</div>
          <div className="header-sub">Interactive NLP Pipeline — powered by NLTK</div>
        </div>
        <span className="header-badge">NLP Course</span>
      </header>

      {loading && <div className="loading-bar" />}

      <div className="layout">
        {/* ── Left Panel ── */}
        <aside className="left-panel">
          <div className="panel-section">
            <div className="panel-label">Input Text</div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type or paste your text here..."
              rows={6}
            />
          </div>

          <div className="panel-label" style={{ padding: "14px 20px 0" }}>
            Pipeline Steps
          </div>
          <PipelineControls
            steps={ALL_STEPS}
            activeSteps={activeSteps}
            onToggle={toggleStep}
          />
        </aside>

        {/* ── Right Panel ── */}
        <main className="right-panel">
          <div className="pipeline-header">
            <span className="pipeline-title">
              Pipeline Output
              {orderedActive.length > 0 &&
                ` — ${orderedActive.length} step${orderedActive.length > 1 ? "s" : ""} active`}
            </span>
            <div className="legend">
              <div className="legend-item">
                <div className="legend-dot kept" /> Kept
              </div>
              <div className="legend-item">
                <div className="legend-dot modified" /> Modified
              </div>
              <div className="legend-item">
                <div className="legend-dot removed" /> Removed
              </div>
            </div>
          </div>

          <div className="pipeline-body">
            {!text.trim() && (
              <div className="empty-state">
                <div className="empty-icon">✍️</div>
                <div className="empty-text">Enter some text to see the pipeline in action</div>
              </div>
            )}

            {text.trim() && orderedActive.length === 0 && (
              <div className="no-steps">Enable at least one pipeline step to see results.</div>
            )}

            {result?.stages?.map((stage) => (
              <StepCard key={stage.step} stage={stage} />
            ))}
          </div>

          <StatsBar stats={result?.stats} finalText={result?.final_text} />
        </main>
      </div>
    </>
  );
}
