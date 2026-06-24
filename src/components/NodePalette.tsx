import type { NodeType } from '../types/workflow';
import { NODE_META } from '../types/workflow';

interface NodePaletteProps {
  onAddNode: (type: NodeType) => void;
  onClose: () => void;
}

const PALETTE_NODES: NodeType[] = [
  'tap', 'swipe', 'wait', 'imageMatch',
  'condition', 'loop', 'textInput', 'back', 'launchApp', 'end',
];

export default function NodePalette({ onAddNode, onClose }: NodePaletteProps) {
  return (
    <div className="node-palette-overlay" onClick={onClose}>
      <div className="node-palette" onClick={(e) => e.stopPropagation()}>
        <div className="palette-header">
          <h3>添加节点</h3>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="palette-grid">
          {PALETTE_NODES.map((type) => {
            const meta = NODE_META[type];
            return (
              <button
                key={type}
                className="palette-item"
                onClick={() => { onAddNode(type); onClose(); }}
                style={{ '--node-color': meta.color } as React.CSSProperties}
              >
                <span className="palette-icon">{meta.icon}</span>
                <span className="palette-label">{meta.label}</span>
                <span className="palette-desc">{meta.description}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
