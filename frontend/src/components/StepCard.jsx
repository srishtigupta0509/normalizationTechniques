export default function StepCard({ stage }) {
  const kept = stage.tokens.filter((t) => t.status === "kept").length;
  const removed = stage.tokens.filter((t) => t.status === "removed").length;
  const modified = stage.tokens.filter((t) => t.status === "modified").length;

  return (
    <div className="stage-card">
      <div className="stage-header">
        <span className="stage-arrow">▶</span>
        <span className="stage-label">{stage.label}</span>
        <span className="stage-count">
          {kept > 0 && `${kept} kept`}
          {modified > 0 && `  ·  ${modified} modified`}
          {removed > 0 && `  ·  ${removed} removed`}
        </span>
      </div>

      <div className="token-area">
        {stage.tokens.length === 0 ? (
          <span style={{ color: "var(--text-muted)", fontSize: 12 }}>— no tokens remaining —</span>
        ) : (
          stage.tokens.map((token, i) => (
            <span
              key={i}
              className={`token ${token.status}`}
              title={token.original ? `was: ${token.original}` : undefined}
            >
              {token.text}
            </span>
          ))
        )}
      </div>
    </div>
  );
}
