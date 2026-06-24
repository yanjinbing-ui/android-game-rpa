import type {
  WorkflowNode,
  TapConfig,
  SwipeConfig,
  WaitConfig,
  ImageMatchConfig,
  ConditionConfig,
  LoopConfig,
  TextInputConfig,
  LaunchAppConfig,
  NodeConfig,
} from '../types/workflow';
import { NODE_META } from '../types/workflow';

interface NodeConfigPanelProps {
  node: WorkflowNode;
  onUpdate: (id: string, updates: { label?: string; config?: NodeConfig }) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export default function NodeConfigPanel({
  node,
  onUpdate,
  onDelete,
  onClose,
}: NodeConfigPanelProps) {
  const meta = NODE_META[node.type];

  const updateConfig = <T extends NodeConfig>(field: keyof T, value: T[keyof T]) => {
    onUpdate(node.id, {
      config: { ...node.config, [field as string]: value } as NodeConfig,
    });
  };

  const renderConfigFields = () => {
    switch (node.type) {
      case 'tap': {
        const cfg = node.config as TapConfig;
        return (
          <>
            <div className="config-field">
              <label>X 坐标</label>
              <input
                type="number"
                value={cfg.targetX}
                onChange={(e) => updateConfig<TapConfig>('targetX', Number(e.target.value))}
              />
            </div>
            <div className="config-field">
              <label>Y 坐标</label>
              <input
                type="number"
                value={cfg.targetY}
                onChange={(e) => updateConfig<TapConfig>('targetY', Number(e.target.value))}
              />
            </div>
            <div className="config-field">
              <label>按压时长 (ms)</label>
              <input
                type="number"
                value={cfg.duration}
                onChange={(e) => updateConfig<TapConfig>('duration', Number(e.target.value))}
              />
              <span className="field-hint">0 = 普通点击，&gt;0 = 长按</span>
            </div>
          </>
        );
      }
      case 'swipe': {
        const cfg = node.config as SwipeConfig;
        return (
          <>
            <div className="config-row">
              <div className="config-field">
                <label>起点 X</label>
                <input
                  type="number"
                  value={cfg.startX}
                  onChange={(e) => updateConfig<SwipeConfig>('startX', Number(e.target.value))}
                />
              </div>
              <div className="config-field">
                <label>起点 Y</label>
                <input
                  type="number"
                  value={cfg.startY}
                  onChange={(e) => updateConfig<SwipeConfig>('startY', Number(e.target.value))}
                />
              </div>
            </div>
            <div className="config-row">
              <div className="config-field">
                <label>终点 X</label>
                <input
                  type="number"
                  value={cfg.endX}
                  onChange={(e) => updateConfig<SwipeConfig>('endX', Number(e.target.value))}
                />
              </div>
              <div className="config-field">
                <label>终点 Y</label>
                <input
                  type="number"
                  value={cfg.endY}
                  onChange={(e) => updateConfig<SwipeConfig>('endY', Number(e.target.value))}
                />
              </div>
            </div>
            <div className="config-field">
              <label>滑动时长 (ms)</label>
              <input
                type="number"
                value={cfg.duration}
                onChange={(e) => updateConfig<SwipeConfig>('duration', Number(e.target.value))}
              />
            </div>
          </>
        );
      }
      case 'wait': {
        const cfg = node.config as WaitConfig;
        return (
          <div className="config-field">
            <label>等待时长 (ms)</label>
            <input
              type="number"
              value={cfg.duration}
              onChange={(e) => updateConfig<WaitConfig>('duration', Number(e.target.value))}
            />
            <span className="field-hint">{(cfg.duration / 1000).toFixed(1)} 秒</span>
          </div>
        );
      }
      case 'imageMatch': {
        const cfg = node.config as ImageMatchConfig;
        return (
          <>
            <div className="config-field">
              <label>图片名称</label>
              <input
                type="text"
                value={cfg.imageName}
                placeholder="例如：confirm_button.png"
                onChange={(e) => updateConfig<ImageMatchConfig>('imageName', e.target.value)}
              />
            </div>
            <div className="config-field">
              <label>匹配置信度 (%)</label>
              <input
                type="range"
                min="0"
                max="100"
                value={cfg.confidence}
                onChange={(e) => updateConfig<ImageMatchConfig>('confidence', Number(e.target.value))}
              />
              <span className="field-value">{cfg.confidence}%</span>
            </div>
            <div className="config-field">
              <label>超时时间 (ms)</label>
              <input
                type="number"
                value={cfg.timeout}
                onChange={(e) => updateConfig<ImageMatchConfig>('timeout', Number(e.target.value))}
              />
            </div>
          </>
        );
      }
      case 'condition': {
        const cfg = node.config as ConditionConfig;
        return (
          <>
            <div className="config-field">
              <label>条件类型</label>
              <select
                value={cfg.type}
                onChange={(e) => updateConfig<ConditionConfig>('type', e.target.value as ConditionConfig['type'])}
              >
                <option value="imageFound">图片是否找到</option>
                <option value="timeout">是否超时</option>
                <option value="custom">自定义表达式</option>
              </select>
            </div>
            <div className="config-field">
              <label>表达式</label>
              <input
                type="text"
                value={cfg.expression}
                placeholder="条件表达式..."
                onChange={(e) => updateConfig<ConditionConfig>('expression', e.target.value)}
              />
            </div>
          </>
        );
      }
      case 'loop': {
        const cfg = node.config as LoopConfig;
        return (
          <>
            <div className="config-field">
              <label>循环次数</label>
              <input
                type="number"
                min="0"
                value={cfg.count}
                onChange={(e) => updateConfig<LoopConfig>('count', Number(e.target.value))}
              />
              <span className="field-hint">0 = 无限循环</span>
            </div>
            <div className="config-field">
              <label>退出条件</label>
              <input
                type="text"
                value={cfg.breakCondition ?? ''}
                placeholder="可选的退出条件表达式"
                onChange={(e) => updateConfig<LoopConfig>('breakCondition', e.target.value)}
              />
            </div>
          </>
        );
      }
      case 'textInput': {
        const cfg = node.config as TextInputConfig;
        return (
          <div className="config-field">
            <label>输入文本</label>
            <textarea
              value={cfg.text}
              placeholder="要输入的文本内容..."
              onChange={(e) => updateConfig<TextInputConfig>('text', e.target.value)}
            />
          </div>
        );
      }
      case 'launchApp': {
        const cfg = node.config as LaunchAppConfig;
        return (
          <div className="config-field">
            <label>应用包名</label>
            <input
              type="text"
              value={cfg.packageName}
              placeholder="com.example.game"
              onChange={(e) => updateConfig<LaunchAppConfig>('packageName', e.target.value)}
            />
          </div>
        );
      }
      default:
        return <p className="config-hint">此节点无需配置</p>;
    }
  };

  return (
    <div className="config-panel-overlay" onClick={onClose}>
      <div className="config-panel" onClick={(e) => e.stopPropagation()}>
        <div className="config-header" style={{ backgroundColor: meta.color }}>
          <span className="config-icon">{meta.icon}</span>
          <div className="config-title-area">
            <input
              className="config-title-input"
              value={node.label}
              onChange={(e) => onUpdate(node.id, { label: e.target.value })}
            />
            <span className="config-type">{meta.label}</span>
          </div>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="config-body">
          {renderConfigFields()}
        </div>

        <div className="config-actions">
          {node.type !== 'start' && (
            <button
              className="action-btn delete-btn"
              onClick={() => { onDelete(node.id); onClose(); }}
            >
              🗑 删除节点
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
