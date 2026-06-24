import { useState, useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  BackgroundVariant,
  type OnConnect,
  type Edge,
  type ColorMode,
  type NodeChange,
  type EdgeChange,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import RpaNode from './components/RpaNode';
import type { RpaFlowNode, RpaNodeData } from './components/RpaNode';
import Toolbar from './components/Toolbar';
import NodePalette from './components/NodePalette';
import NodeConfigPanel from './components/NodeConfigPanel';
import type { NodeType, NodeConfig, Workflow } from './types/workflow';
import { NODE_META } from './types/workflow';
import { v4 as uuidv4 } from 'uuid';
import './App.css';

const nodeTypes = { rpa: RpaNode };

function createDefaultConfig(type: NodeType): NodeConfig {
  switch (type) {
    case 'tap':
      return { targetX: 540, targetY: 960, duration: 0 };
    case 'swipe':
      return { startX: 540, startY: 1200, endX: 540, endY: 600, duration: 300 };
    case 'wait':
      return { duration: 1000 };
    case 'imageMatch':
      return { imageName: '', confidence: 80, timeout: 5000 };
    case 'condition':
      return { type: 'imageFound', expression: '' };
    case 'loop':
      return { count: 3 };
    case 'textInput':
      return { text: '' };
    case 'launchApp':
      return { packageName: '' };
    default:
      return {};
  }
}

const initialNodes: RpaFlowNode[] = [
  {
    id: uuidv4(),
    type: 'rpa',
    position: { x: 250, y: 50 },
    data: { rpaType: 'start', label: '开始', config: {} },
  },
];

const initialEdges: Edge[] = [];

const colorMode: ColorMode = 'dark';

function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState<RpaFlowNode>(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(initialEdges);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [showPalette, setShowPalette] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [workflowName, setWorkflowName] = useState('新建工作流');

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) ?? null,
    [nodes, selectedNodeId],
  );

  const onConnect: OnConnect = useCallback(
    (params) => {
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            animated: true,
            style: { stroke: '#6366f1', strokeWidth: 2 },
          },
          eds,
        ),
      );
    },
    [setEdges],
  );

  const handleNodesChange = useCallback(
    (changes: NodeChange<RpaFlowNode>[]) => {
      onNodesChange(changes);
      for (const change of changes) {
        if (change.type === 'select' && change.selected) {
          setSelectedNodeId(change.id);
        }
      }
    },
    [onNodesChange],
  );

  const handleNodeDoubleClick = useCallback(
    (_event: React.MouseEvent, node: RpaFlowNode) => {
      setSelectedNodeId(node.id);
      setShowConfig(true);
    },
    [],
  );

  const handleEdgesChange = useCallback(
    (changes: EdgeChange<Edge>[]) => {
      onEdgesChange(changes);
    },
    [onEdgesChange],
  );

  const handleAddNode = useCallback(
    (type: NodeType) => {
      const meta = NODE_META[type];
      const maxY = nodes.reduce((max, n) => Math.max(max, n.position.y), 0);
      const newNode: RpaFlowNode = {
        id: uuidv4(),
        type: 'rpa',
        position: { x: 250, y: maxY + 100 },
        data: {
          rpaType: type,
          label: meta.label,
          config: createDefaultConfig(type),
        },
      };
      setNodes((nds) => [...nds, newNode]);
      setSelectedNodeId(newNode.id);
      setShowConfig(true);
    },
    [nodes, setNodes],
  );

  const handleUpdateNode = useCallback(
    (id: string, updates: { label?: string; config?: NodeConfig }) => {
      setNodes((nds) =>
        nds.map((n) => {
          if (n.id !== id) return n;
          const newData: RpaNodeData = { ...n.data };
          if (updates.label !== undefined) newData.label = updates.label;
          if (updates.config !== undefined) newData.config = updates.config;
          return { ...n, data: newData };
        }),
      );
    },
    [setNodes],
  );

  const handleDeleteNode = useCallback(
    (id: string) => {
      setNodes((nds) => nds.filter((n) => n.id !== id));
      setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
      setSelectedNodeId(null);
      setShowConfig(false);
    },
    [setNodes, setEdges],
  );

  const handleExport = useCallback(() => {
    const workflow: Workflow = {
      id: uuidv4(),
      name: workflowName,
      description: '',
      nodes: nodes.map((n) => ({
        id: n.id,
        type: n.data.rpaType,
        label: n.data.label,
        config: n.data.config,
        position: n.position,
      })),
      connections: edges.map((e) => ({
        id: e.id,
        fromNodeId: e.source,
        toNodeId: e.target,
        label: typeof e.label === 'string' ? e.label : undefined,
      })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const json = JSON.stringify(workflow, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${workflowName || 'workflow'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [nodes, edges, workflowName]);

  const handleImport = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const workflow = JSON.parse(reader.result as string) as Workflow;
          if (!workflow.nodes || !workflow.connections) {
            alert('无效的工作流 JSON 文件');
            return;
          }
          const importedNodes: RpaFlowNode[] = workflow.nodes.map((n) => ({
            id: n.id,
            type: 'rpa' as const,
            position: n.position,
            data: {
              rpaType: n.type,
              label: n.label,
              config: n.config,
            },
          }));
          const importedEdges: Edge[] = workflow.connections.map((c) => ({
            id: c.id,
            source: c.fromNodeId,
            target: c.toNodeId,
            animated: true,
            style: { stroke: '#6366f1', strokeWidth: 2 },
            label: c.label,
          }));
          setNodes(importedNodes);
          setEdges(importedEdges);
          setWorkflowName(workflow.name);
          setSelectedNodeId(null);
          setShowConfig(false);
        } catch {
          alert('无效的工作流 JSON 文件');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }, [setNodes, setEdges]);

  const handleReset = useCallback(() => {
    if (confirm('确定要重置工作流吗？所有节点和连接将被清除。')) {
      setNodes(initialNodes);
      setEdges([]);
      setWorkflowName('新建工作流');
      setSelectedNodeId(null);
      setShowConfig(false);
    }
  }, [setNodes, setEdges]);

  const miniMapNodeColor = useCallback((node: RpaFlowNode) => {
    return NODE_META[node.data.rpaType]?.color ?? '#666';
  }, []);

  return (
    <div className="app">
      <Toolbar
        workflowName={workflowName}
        onNameChange={setWorkflowName}
        onShowPalette={() => setShowPalette(true)}
        onExport={handleExport}
        onImport={handleImport}
        onReset={handleReset}
      />

      <div className="flow-container">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={handleNodesChange}
          onEdgesChange={handleEdgesChange}
          onConnect={onConnect}
          onNodeDoubleClick={handleNodeDoubleClick}
          nodeTypes={nodeTypes}
          colorMode={colorMode}
          fitView
          deleteKeyCode="Delete"
          selectionKeyCode={null}
          multiSelectionKeyCode="Shift"
          snapToGrid
          snapGrid={[15, 15]}
          defaultEdgeOptions={{
            animated: true,
            style: { stroke: '#6366f1', strokeWidth: 2 },
          }}
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
          <Controls />
          <MiniMap
            nodeColor={miniMapNodeColor}
            maskColor="rgba(15, 23, 42, 0.7)"
            style={{ backgroundColor: '#1e293b' }}
          />
        </ReactFlow>
      </div>

      <div className="workflow-info">
        <span>节点: {nodes.length}</span>
        <span className="divider">|</span>
        <span>连接: {edges.length}</span>
      </div>

      {showPalette && (
        <NodePalette
          onAddNode={handleAddNode}
          onClose={() => setShowPalette(false)}
        />
      )}

      {showConfig && selectedNode && (
        <NodeConfigPanel
          node={{
            id: selectedNode.id,
            type: selectedNode.data.rpaType,
            label: selectedNode.data.label,
            config: selectedNode.data.config,
            position: selectedNode.position,
          }}
          onUpdate={handleUpdateNode}
          onDelete={handleDeleteNode}
          onClose={() => { setShowConfig(false); setSelectedNodeId(null); }}
        />
      )}
    </div>
  );
}

export default App;
