import { Handle, Position } from 'reactflow';
import type { ReactNode } from 'react';
import type { NodeProps } from 'reactflow';
import type { WorkflowNodeData } from '../types/workflow';
import './node-styles.css';

type BaseNodeProps = NodeProps<WorkflowNodeData> & {
  hideTarget?: boolean;
  hideSource?: boolean;
  children?: ReactNode;
};

export function BaseNode({ data, children, hideTarget, hideSource }: BaseNodeProps) {
  return (
    <div className="node-card">
      {!hideTarget && <Handle type="target" position={Position.Top} />}
      <div className={`node-chip node-chip-${data.type}`}>{data.type}</div>
      <div className="node-title">{data.label || 'Untitled'}</div>
      {children}
      {!hideSource && <Handle type="source" position={Position.Bottom} />}
    </div>
  );
}

