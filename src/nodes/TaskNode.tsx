import type { NodeProps } from 'reactflow';
import type { TaskNodeData } from '../types/workflow';
import { BaseNode } from './BaseNode';

export function TaskNode({ data, ...rest }: NodeProps<TaskNodeData>) {
  return (
    <BaseNode data={data} {...rest}>
      <div className="node-subtext">{data.assignee ? `Assignee: ${data.assignee}` : 'Unassigned'}</div>
    </BaseNode>
  );
}

