import { useCallback, useEffect, useMemo, useState } from 'react';
import ReactFlow, {
  Background,
  Controls,
  ReactFlowProvider,
  addEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from 'reactflow';
import type { Connection, Edge, Node, NodeMouseHandler } from 'reactflow';
import 'reactflow/dist/style.css';
import './App.css';
import './nodes/node-styles.css';
import { Sidebar } from './components/Sidebar';
import { NodeFormPanel } from './components/NodeFormPanel';
import { SimulationPanel } from './components/SimulationPanel';
import type { AutomationAction, SimulationResult } from './types/api';
import type { WorkflowNodeData } from './types/workflow';
import { fetchAutomations, simulateWorkflow } from './api/workflowApi';
import { StartNode } from './nodes/StartNode';
import { TaskNode } from './nodes/TaskNode';
import { ApprovalNode } from './nodes/ApprovalNode';
import { AutomatedNode } from './nodes/AutomatedNode';
import { EndNode } from './nodes/EndNode';

const nodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  automated: AutomatedNode,
  end: EndNode,
};

const initialNodes: Node<WorkflowNodeData>[] = [
  {
    id: 'start',
    type: 'start',
    position: { x: 100, y: 100 },
    data: { id: 'start', type: 'start', label: 'Start', metadata: {} },
  },
  {
    id: 'end',
    type: 'end',
    position: { x: 400, y: 320 },
    data: { id: 'end', type: 'end', label: 'Complete', showSummary: true, message: 'Done' },
  },
];

function Designer() {
  const [nodes, setNodes, onNodesChange] = useNodesState<WorkflowNodeData>(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>('start');
  const [automations, setAutomations] = useState<AutomationAction[]>([]);
  const [simResult, setSimResult] = useState<SimulationResult | null>(null);
  const [simLoading, setSimLoading] = useState(false);
  const { project } = useReactFlow();

  useEffect(() => {
    fetchAutomations()
      .then(setAutomations)
      .catch((err) => console.error(err));
  }, []);

  const onConnect = useCallback(
    (connection: Connection) => {
      const targetNode = nodes.find((n) => n.id === connection.target);
      if (targetNode?.type === 'start') return;
      setEdges((eds) => addEdge(connection, eds));
    },
    [nodes, setEdges],
  );

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow') as WorkflowNodeData['type'];
      if (!type) return;

      if (type === 'start' && nodes.some((n) => n.type === 'start')) {
        return;
      }

      const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect();
      const position = project({ x: event.clientX - bounds.left, y: event.clientY - bounds.top });
      const newNode = buildNode(type, position);
      setNodes((nds) => nds.concat(newNode));
      setSelectedNodeId(newNode.id);
    },
    [nodes, project, setNodes],
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId)?.data ?? null,
    [nodes, selectedNodeId],
  );

  const onNodeClick: NodeMouseHandler = (_, node) => setSelectedNodeId(node.id);

  const onNodesDelete = useCallback(
    (deleted: Node[]) => {
      if (deleted.some((n) => n.id === selectedNodeId)) {
        setSelectedNodeId(null);
      }
    },
    [selectedNodeId],
  );

  const updateNodeData = (updated: WorkflowNodeData) => {
    setNodes((prev) =>
      prev.map((node) => (node.id === updated.id ? { ...node, data: updated } : node)),
    );
  };

  const runSimulation = async () => {
    setSimLoading(true);
    try {
      const workflow = {
        nodes: nodes.map((n) => n.data),
        edges: edges.map(({ id, source, target }) => ({ id, source, target })),
      };
      const result = await simulateWorkflow({ workflow });
      setSimResult(result);
    } catch (e) {
      setSimResult({
        ok: false,
        issues: ['Simulation failed. See console for details.'],
        steps: [],
      });
      console.error(e);
    } finally {
      setSimLoading(false);
    }
  };

  return (
    <div className="workspace">
      <Sidebar />
      <main className="canvas-area">
        <header className="topbar">
          <div>
            <div className="eyebrow">HR Workflow Designer</div>
            <h1>Visual builder</h1>
          </div>
          <div className="topbar__actions">
            <button onClick={runSimulation} disabled={simLoading}>
              {simLoading ? 'Running…' : 'Run simulation'}
            </button>
          </div>
        </header>
        <div className="canvas-shell">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={onNodeClick}
            onNodesDelete={onNodesDelete}
            onConnect={onConnect}
            onDrop={onDrop}
            onDragOver={onDragOver}
            nodeTypes={nodeTypes}
            fitView
          >
            <Background gap={16} />
            <Controls />
          </ReactFlow>
        </div>
      </main>
      <div className="side-panels">
        <NodeFormPanel node={selectedNode} automations={automations} onChange={updateNodeData} />
        <SimulationPanel loading={simLoading} result={simResult} onRun={runSimulation} />
      </div>
    </div>
  );
}

function buildNode(type: WorkflowNodeData['type'], position: { x: number; y: number }): Node<WorkflowNodeData> {
  const id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
  const base = { id, type, position };
  switch (type) {
    case 'start':
      return { ...base, data: { id, type, label: 'Start', metadata: {} }, type: 'start' };
    case 'task':
      return {
        ...base,
        data: { id, type, label: 'Task', customFields: {}, description: '' },
        type: 'task',
      };
    case 'approval':
      return { ...base, data: { id, type, label: 'Approval', approverRole: '' }, type: 'approval' };
    case 'automated':
      return { ...base, data: { id, type, label: 'Automated', params: {} }, type: 'automated' };
    case 'end':
    default:
      return {
        ...base,
        data: { id, type: 'end', label: 'End', message: 'Completed', showSummary: true },
        type: 'end',
      };
  }
}

export default function App() {
  return (
    <ReactFlowProvider>
      <Designer />
    </ReactFlowProvider>
  );
}
