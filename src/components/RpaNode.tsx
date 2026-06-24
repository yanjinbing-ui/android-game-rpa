import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import type { NodeProps, Node } from '@xyflow/react';
import type { NodeType, NodeConfig } from '../types/workflow';
import { NODE_META } from '../types/workflow';

export interface RpaNodeData {
  rpaType: NodeType;
  label: string;
  config: NodeConfig;
  [key: string]: unknown;
}

export type RpaFlowNode = Node<RpaNodeData, 'rpa'>;

function RpaNode({ data, selected }: NodeProps<RpaFlowNode>) {
  const meta = NODE_META[data.rpaType];

  return (
    <div
      className={`rpa-node ${selected ? 'selected' : ''}`}
      style={{ '--node-color': meta.color } as React.CSSProperties}
    >
      <Handle type="target" position={Position.Top} className="rpa-handle" />
      <span className="rpa-node-icon">{meta.icon}</span>
      <span className="rpa-node-label">{data.label}</span>
      <Handle type="source" position={Position.Bottom} className="rpa-handle" />
    </div>
  );
}

export default memo(RpaNode);
