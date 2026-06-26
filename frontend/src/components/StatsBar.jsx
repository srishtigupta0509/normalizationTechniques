export default function StatsBar({ stats, finalText }) {
  if (!stats) {
    return (
      <div className="stats-bar">
        <span style={{ color: "var(--text-muted)", fontSize: 12 }}>
          Run the pipeline to see stats
        </span>
      </div>
    );
  }

  return (
    <div className="stats-bar">
      <div className="stat">
        <span className="stat-label">Original tokens</span>
        <span className="stat-value">{stats.original}</span>
      </div>
      <div className="stat-divider" />
      <div className="stat">
        <span className="stat-label">Final tokens</span>
        <span className="stat-value highlight">{stats.final}</span>
      </div>
      <div className="stat-divider" />
      <div className="stat">
        <span className="stat-label">Reduction</span>
        <span className="stat-value highlight">{stats.reduction}%</span>
      </div>
      {finalText && (
        <>
          <div className="stat-divider" />
          <div className="stat" style={{ flex: 1, overflow: "hidden" }}>
            <span className="stat-label" style={{ whiteSpace: "nowrap" }}>Final output</span>
            <span
              className="stat-value"
              style={{
                fontSize: 11,
                fontWeight: 400,
                color: "var(--text-secondary)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                maxWidth: "100%",
              }}
            >
              {finalText}
            </span>
          </div>
        </>
      )}
    </div>
  );
}
