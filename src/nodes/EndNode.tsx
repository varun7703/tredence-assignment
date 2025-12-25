import type { NodeProps } from 'reactflow';
import type { EndNodeData } from '../types/workflow';
import { BaseNode } from './BaseNode';

export function EndNode({ data, ...rest }: NodeProps<EndNodeData>) {
  return (
    <BaseNode data={data} {...rest} hideSource>
      <div className="node-subtext">{data.message ?? 'Finish'}</div>
    </BaseNode>
  );
}

