import type { NodeProps } from 'reactflow';
import type { AutomatedNodeData } from '../types/workflow';
import { BaseNode } from './BaseNode';

export function AutomatedNode({ data, ...rest }: NodeProps<AutomatedNodeData>) {
  return (
    <BaseNode data={data} {...rest}>
      <div className="node-subtext">{data.actionId ?? 'Action not set'}</div>
    </BaseNode>
  );
}

