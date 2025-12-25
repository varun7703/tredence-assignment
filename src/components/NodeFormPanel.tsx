import type { AutomationAction } from '../types/api';
import type {
  ApprovalNodeData,
  AutomatedNodeData,
  EndNodeData,
  StartNodeData,
  TaskNodeData,
  WorkflowNodeData,
} from '../types/workflow';
import { KeyValueEditor } from './KeyValueEditor';

interface Props {
  node: WorkflowNodeData | null;
  automations: AutomationAction[];
  onChange: (node: WorkflowNodeData) => void;
}

export function NodeFormPanel({ node, automations, onChange }: Props) {
  if (!node) {
    return (
      <aside className="panel">
        <h3>Node Form</h3>
        <p className="muted">Select a node to edit configuration.</p>
      </aside>
    );
  }

  const update = (data: Partial<WorkflowNodeData>) => {
    onChange({ ...node, ...data } as WorkflowNodeData);
  };

  return (
    <aside className="panel">
      <div className="panel__header">
        <div>
          <div className="eyebrow">Node Type</div>
          <h3>{node.type.toUpperCase()}</h3>
        </div>
      </div>
      <div className="form-grid">
        <label className="field">
          <span className="field-label">Title</span>
          <input value={node.label} onChange={(e) => update({ label: e.target.value })} />
        </label>

        {node.type === 'start' && (
          <StartForm node={node as StartNodeData} onChange={onChange} />
        )}
        {node.type === 'task' && <TaskForm node={node as TaskNodeData} onChange={onChange} />}
        {node.type === 'approval' && (
          <ApprovalForm node={node as ApprovalNodeData} onChange={onChange} />
        )}
        {node.type === 'automated' && (
          <AutomatedForm
            node={node as AutomatedNodeData}
            automations={automations}
            onChange={onChange}
          />
        )}
        {node.type === 'end' && <EndForm node={node as EndNodeData} onChange={onChange} />}
      </div>
    </aside>
  );
}

function StartForm({ node, onChange }: { node: StartNodeData; onChange: (n: WorkflowNodeData) => void }) {
  return (
    <>
      <KeyValueEditor
        label="Metadata (key/value)"
        values={node.metadata}
        onChange={(metadata) => onChange({ ...node, metadata })}
      />
    </>
  );
}

function TaskForm({ node, onChange }: { node: TaskNodeData; onChange: (n: WorkflowNodeData) => void }) {
  return (
    <>
      <label className="field">
        <span className="field-label">Description</span>
        <textarea
          value={node.description ?? ''}
          onChange={(e) => onChange({ ...node, description: e.target.value })}
        />
      </label>
      <label className="field">
        <span className="field-label">Assignee</span>
        <input
          value={node.assignee ?? ''}
          onChange={(e) => onChange({ ...node, assignee: e.target.value })}
        />
      </label>
      <label className="field">
        <span className="field-label">Due Date</span>
        <input
          type="date"
          value={node.dueDate ?? ''}
          onChange={(e) => onChange({ ...node, dueDate: e.target.value })}
        />
      </label>
      <KeyValueEditor
        label="Custom Fields"
        values={node.customFields}
        onChange={(customFields) => onChange({ ...node, customFields })}
      />
    </>
  );
}

function ApprovalForm({
  node,
  onChange,
}: {
  node: ApprovalNodeData;
  onChange: (n: WorkflowNodeData) => void;
}) {
  return (
    <>
      <label className="field">
        <span className="field-label">Approver Role</span>
        <input
          value={node.approverRole ?? ''}
          onChange={(e) => onChange({ ...node, approverRole: e.target.value })}
        />
      </label>
      <label className="field">
        <span className="field-label">Auto-approve Threshold</span>
        <input
          type="number"
          value={node.threshold ?? 0}
          onChange={(e) =>
            onChange({ ...node, threshold: Number.isNaN(Number(e.target.value)) ? undefined : Number(e.target.value) })
          }
        />
      </label>
    </>
  );
}

function AutomatedForm({
  node,
  automations,
  onChange,
}: {
  node: AutomatedNodeData;
  automations: AutomationAction[];
  onChange: (n: WorkflowNodeData) => void;
}) {
  const selectedAction = automations.find((a) => a.id === node.actionId);

  const updateParam = (key: string, value: string) => {
    onChange({ ...node, params: { ...node.params, [key]: value } });
  };

  return (
    <>
      <label className="field">
        <span className="field-label">Action</span>
        <select
          value={node.actionId ?? ''}
          onChange={(e) =>
            onChange({
              ...node,
              actionId: e.target.value || undefined,
              params: {},
            })
          }
        >
          <option value="">Select action</option>
          {automations.map((action) => (
            <option key={action.id} value={action.id}>
              {action.label}
            </option>
          ))}
        </select>
      </label>
      {selectedAction && (
        <div className="field">
          <span className="field-label">Parameters</span>
          <div className="params-grid">
            {selectedAction.params.map((param) => (
              <label key={param} className="field param-field">
                <span className="field-label">{param}</span>
                <input
                  value={node.params[param] ?? ''}
                  onChange={(e) => updateParam(param, e.target.value)}
                />
              </label>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function EndForm({ node, onChange }: { node: EndNodeData; onChange: (n: WorkflowNodeData) => void }) {
  return (
    <>
      <label className="field">
        <span className="field-label">Completion Message</span>
        <input
          value={node.message ?? ''}
          onChange={(e) => onChange({ ...node, message: e.target.value })}
        />
      </label>
      <label className="field checkbox">
        <input
          type="checkbox"
          checked={node.showSummary}
          onChange={(e) => onChange({ ...node, showSummary: e.target.checked })}
        />
        <span className="field-label">Show summary to requester</span>
      </label>
    </>
  );
}

