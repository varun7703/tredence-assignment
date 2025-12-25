import type { NodeProps } from 'reactflow';
import type { StartNodeData } from '../types/workflow';
import { BaseNode } from './BaseNode';

export function StartNode(props: NodeProps<StartNodeData>) {
  return (
    <BaseNode {...props} hideTarget>
      <div className="node-subtext">Entry point</div>
    </BaseNode>
  );
}

