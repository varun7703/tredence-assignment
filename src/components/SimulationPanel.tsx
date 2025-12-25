import type { SimulationResult } from '../types/api';

interface Props {
  loading: boolean;
  result: SimulationResult | null;
  onRun: () => void;
}

export function SimulationPanel({ loading, result, onRun }: Props) {
  return (
    <aside className="panel">
      <div className="panel__header">
        <div>
          <div className="eyebrow">Sandbox</div>
          <h3>Workflow Test</h3>
          <p className="muted">Serialize and simulate the current workflow.</p>
        </div>
        <button onClick={onRun} disabled={loading}>
          {loading ? 'Running…' : 'Run Simulation'}
        </button>
      </div>
      {result ? (
        <div className="sim-result">
          <div className={`pill ${result.ok ? 'pill--success' : 'pill--error'}`}>
            {result.ok ? 'Valid' : 'Issues'}
          </div>
          {result.issues && (
            <ul className="issues">
              {result.issues.map((issue) => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
          )}
          <div className="steps">
            {result.steps.map((step, idx) => (
              <div key={step.nodeId} className="step">
                <div className="step-index">{idx + 1}</div>
                <div>
                  <div className="step-title">{step.message}</div>
                  <div className="muted">Node {step.nodeId}</div>
                </div>
              </div>
            ))}
            {result.steps.length === 0 && <div className="muted">No steps executed.</div>}
          </div>
        </div>
      ) : (
        <div className="muted">Awaiting first run.</div>
      )}
    </aside>
  );
}

