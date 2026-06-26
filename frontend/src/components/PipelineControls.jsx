export default function PipelineControls({ steps, activeSteps, onToggle }) {
  return (
    <div className="steps-list">
      {steps.map((step, i) => {
        const isActive = activeSteps.has(step.id);
        return (
          <div
            key={step.id}
            className={`step-toggle ${isActive ? "active" : ""}`}
            onClick={() => onToggle(step.id)}
          >
            <div className="step-num">{i + 1}</div>
            <div className="step-name">{step.label}</div>
            <div className="toggle-switch" />
          </div>
        );
      })}
    </div>
  );
}
