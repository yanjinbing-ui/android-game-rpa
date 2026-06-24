export type NodeType =
  | 'tap'
  | 'swipe'
  | 'wait'
  | 'imageMatch'
  | 'condition'
  | 'loop'
  | 'textInput'
  | 'back'
  | 'launchApp'
  | 'start'
  | 'end';

export interface Position {
  x: number;
  y: number;
}

export interface TapConfig {
  targetX: number;
  targetY: number;
  duration: number; // ms, 0=tap, >0=long press
}

export interface SwipeConfig {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  duration: number; // ms
}

export interface WaitConfig {
  duration: number; // ms
}

export interface ImageMatchConfig {
  imageName: string;
  confidence: number; // 0-100
  timeout: number; // ms
  region?: { x: number; y: number; w: number; h: number };
}

export interface ConditionConfig {
  type: 'imageFound' | 'timeout' | 'custom';
  expression: string;
}

export interface LoopConfig {
  count: number; // 0 = infinite
  breakCondition?: string;
}

export interface TextInputConfig {
  text: string;
}

export interface LaunchAppConfig {
  packageName: string;
}

export type NodeConfig =
  | TapConfig
  | SwipeConfig
  | WaitConfig
  | ImageMatchConfig
  | ConditionConfig
  | LoopConfig
  | TextInputConfig
  | LaunchAppConfig
  | Record<string, never>;

export interface WorkflowNode {
  id: string;
  type: NodeType;
  label: string;
  config: NodeConfig;
  position: Position;
}

export interface WorkflowConnection {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  label?: string; // e.g. "Yes" / "No" for conditions
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  nodes: WorkflowNode[];
  connections: WorkflowConnection[];
  createdAt: string;
  updatedAt: string;
}

export const NODE_META: Record<NodeType, { label: string; icon: string; color: string; description: string }> = {
  start:      { label: '开始',     icon: '▶',  color: '#4CAF50', description: '工作流起点' },
  end:        { label: '结束',     icon: '⏹',  color: '#f44336', description: '工作流终点' },
  tap:        { label: '点击',     icon: '👆',  color: '#2196F3', description: '点击屏幕指定坐标' },
  swipe:      { label: '滑动',     icon: '👋',  color: '#9C27B0', description: '从A点滑动到B点' },
  wait:       { label: '等待',     icon: '⏳',  color: '#FF9800', description: '等待指定时间' },
  imageMatch: { label: '图片识别', icon: '🔍',  color: '#00BCD4', description: '在屏幕中查找图片' },
  condition:  { label: '条件分支', icon: '🔀',  color: '#E91E63', description: '根据条件执行不同路径' },
  loop:       { label: '循环',     icon: '🔄',  color: '#795548', description: '重复执行一组操作' },
  textInput:  { label: '文本输入', icon: '⌨',   color: '#607D8B', description: '输入文本内容' },
  back:       { label: '返回',     icon: '↩',   color: '#FF5722', description: '按返回键' },
  launchApp:  { label: '启动应用', icon: '📱',  color: '#3F51B5', description: '启动指定应用' },
};
