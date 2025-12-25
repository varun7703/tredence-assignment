import type { NodeProps } from 'reactflow';
import type { ApprovalNodeData } from '../types/workflow';
import { BaseNode } from './BaseNode';

export function ApprovalNode({ data, ...rest }: NodeProps<ApprovalNodeData>) {
  return (
    <BaseNode data={data} {...rest}>
      <div className="node-subtext">{data.approverRole ?? 'Approver not set'}</div>
    </BaseNode>
  );
}

