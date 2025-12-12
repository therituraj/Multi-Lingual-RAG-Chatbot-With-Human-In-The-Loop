import React, { useState, useCallback, useEffect } from 'react';
import Breadcrumb from '../../Components/common/BreadCrumb';

import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType,
  Handle,
  Position,
} from 'reactflow';
import 'reactflow/dist/style.css';

// Icons (using Unicode symbols for simplicity)
const SaveIcon = () => <span>💾</span>;
const PlusIcon = () => <span>➕</span>;
const EyeIcon = () => <span>👁️</span>;
const MessageIcon = () => <span>💬</span>;
const ListIcon = () => <span>📋</span>;
const CardIcon = () => <span>🎴</span>;
const ActionIcon = () => <span>⚡</span>;
const ConditionIcon = () => <span>🔀</span>;
const BotIcon = () => <span>🤖</span>;
const TrashIcon = () => <span>🗑️</span>;


// Custom Node Components
const MessageNode = ({ data, id }) => (
  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border-2 border-blue-400 dark:border-blue-600 p-4 min-w-[280px]">
    <Handle type="target" position={Position.Top} className="w-3 h-3" />
    <Handle type="target" position={Position.Left} className="w-3 h-3" />
    <Handle type="target" position={Position.Right} className="w-3 h-3" />
    
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        <MessageIcon />
        <span className="font-bold text-sm text-gray-700 dark:text-gray-200">Message</span>
      </div>
      <button
        onClick={() => data.onDelete?.(id)}
        className="text-red-500 hover:text-red-700 text-xs"
      >
        <TrashIcon />
      </button>
    </div>
    
    <div className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-mono">
      ID: {data.nodeId}
    </div>
    
    <textarea
      className="w-full text-sm border rounded p-2 mb-2 bg-white dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200"
      placeholder="Message text (use {0}, {1} for variables)"
      value={data.message || ''}
      onChange={(e) => data.onChange?.(id, 'message', e.target.value)}
      rows={3}
    />
    
    <input
      className="w-full text-xs border rounded p-2 bg-white dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200"
      placeholder="Variables: userName, orderId"
      value={data.variables || ''}
      onChange={(e) => data.onChange?.(id, 'variables', e.target.value)}
    />
    
    <Handle type="source" position={Position.Bottom} className="w-5 h-5" />
  </div>
);

const OptionsNode = ({ data, id }) => (
  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border-2 border-green-400 dark:border-green-600 p-4 min-w-[280px]">
    <Handle type="target" position={Position.Top} className="w-3 h-3" />
    
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        <ListIcon />
        <span className="font-bold text-sm text-gray-700 dark:text-gray-200">User Options</span>
      </div>
      <button
        onClick={() => data.onDelete?.(id)}
        className="text-red-500 hover:text-red-700 text-xs"
      >
        <TrashIcon />
      </button>
    </div>
    
    <div className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-mono">
      ID: {data.nodeId}
    </div>
    
    <textarea
      className="w-full text-sm border rounded p-2 bg-white dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200"
      placeholder="One option per line&#10;Example: Order is late&#10;Items missing"
      value={data.options || ''}
      onChange={(e) => data.onChange?.(id, 'options', e.target.value)}
      rows={4}
    />
    
    <div className="text-xs text-green-600 dark:text-green-400 mt-2">
      Connect each option to next node
    </div>
    
    <Handle type="source" position={Position.Bottom} className="w-3 h-3" />
  </div>
);

const DataNode = ({ data, id }) => (
  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border-2 border-purple-400 dark:border-purple-600 p-4 min-w-[280px]">
    <Handle type="target" position={Position.Top} className="w-3 h-3" />
    
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        <CardIcon />
        <span className="font-bold text-sm text-gray-700 dark:text-gray-200">Show Cards</span>
      </div>
      <button
        onClick={() => data.onDelete?.(id)}
        className="text-red-500 hover:text-red-700 text-xs"
      >
        <TrashIcon />
      </button>
    </div>
    
    <div className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-mono">
      ID: {data.nodeId}
    </div>
    
    <select
      className="w-full text-sm border rounded p-2 mb-2 bg-white dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200"
      value={data.dataType || 'orders'}
      onChange={(e) => data.onChange?.(id, 'dataType', e.target.value)}
    >
      <option value="orders">Order Cards</option>
      <option value="products">Product Cards</option>
      <option value="coupons">Coupon Cards</option>
    </select>
    
    <input
      className="w-full text-xs border rounded p-2 bg-white dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200"
      placeholder="Card click goes to node ID"
      value={data.nextNode || ''}
      onChange={(e) => data.onChange?.(id, 'nextNode', e.target.value)}
    />
    
    <Handle type="source" position={Position.Bottom} className="w-3 h-3" />
  </div>
);

const ConditionNode = ({ data, id }) => (
  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border-2 border-yellow-400 dark:border-yellow-600 p-4 min-w-[280px]">
    <Handle type="target" position={Position.Top} className="w-3 h-3" />
    
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        <ConditionIcon />
        <span className="font-bold text-sm text-gray-700 dark:text-gray-200">Condition</span>
      </div>
      <button
        onClick={() => data.onDelete?.(id)}
        className="text-red-500 hover:text-red-700 text-xs"
      >
        <TrashIcon />
      </button>
    </div>
    
    <div className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-mono">
      ID: {data.nodeId}
    </div>
    
    <select
      className="w-full text-sm border rounded p-2 mb-2 bg-white dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200"
      value={data.conditionType || 'if-else'}
      onChange={(e) => data.onChange?.(id, 'conditionType', e.target.value)}
    >
      <option value="if-else">If-Else</option>
      <option value="switch">Multiple Choices</option>
      <option value="check-value">Check User Data</option>
    </select>
    
    <input
      className="w-full text-xs border rounded p-2 mb-2 bg-white dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200"
      placeholder="Condition: orderTotal > 500"
      value={data.condition || ''}
      onChange={(e) => data.onChange?.(id, 'condition', e.target.value)}
    />
    
    <div className="flex gap-2 text-xs mt-2">
      <div className="flex-1 text-center p-1 bg-green-50 dark:bg-green-900/20 rounded border border-green-300 dark:border-green-700">
        ✓ True
      </div>
      <div className="flex-1 text-center p-1 bg-red-50 dark:bg-red-900/20 rounded border border-red-300 dark:border-red-700">
        ✗ False
      </div>
    </div>
    
    <Handle type="source" position={Position.Bottom} id="true" className="w-3 h-3" style={{ left: '35%' }} />
    <Handle type="source" position={Position.Bottom} id="false" className="w-3 h-3" style={{ left: '65%' }} />
  </div>
);

const ActionNode = ({ data, id }) => (
  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border-2 border-orange-400 dark:border-orange-600 p-4 min-w-[280px]">
    <Handle type="target" position={Position.Top} className="w-3 h-3" />
    
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        <ActionIcon />
        <span className="font-bold text-sm text-gray-700 dark:text-gray-200">Action</span>
      </div>
      <button
        onClick={() => data.onDelete?.(id)}
        className="text-red-500 hover:text-red-700 text-xs"
      >
        <TrashIcon />
      </button>
    </div>
    
    <div className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-mono">
      ID: {data.nodeId}
    </div>
    
    <select
      className="w-full text-sm border rounded p-2 mb-2 bg-white dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200"
      value={data.actionType || 'refund'}
      onChange={(e) => data.onChange?.(id, 'actionType', e.target.value)}
    >
      <option value="refund">Credit Wallet</option>
      <option value="discount">Apply Discount</option>
      <option value="escalate">Escalate to Agent</option>
      <option value="email">Send Email</option>
      <option value="tag">Add Tag</option>
    </select>
    
    <input
      className="w-full text-xs border rounded p-2 bg-white dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200"
      placeholder='Parameters: {"amount": 50}'
      value={data.parameters || ''}
      onChange={(e) => data.onChange?.(id, 'parameters', e.target.value)}
    />
    
    <Handle type="source" position={Position.Bottom} className="w-3 h-3" />
  </div>
);

const nodeTypes = {
  message: MessageNode,
  options: OptionsNode,
  data: DataNode,
  action: ActionNode,
  condition: ConditionNode,
};

// Live Preview Component
const LivePreview = ({ nodes, edges, onClose }) => {
  const [chatHistory, setChatHistory] = useState([]);
  const [currentNodeId, setCurrentNodeId] = useState(null);

  useEffect(() => {
    // Find START node
    const startNode = nodes.find(n => n.data.nodeId === 'START');
    if (startNode) {
      processNode(startNode.id);
    }
  }, []);

  const processNode = (nodeId) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;

    const newMsg = {
      role: 'bot',
      type: node.type,
      data: node.data,
      nodeId: node.id
    };

    setChatHistory(prev => [...prev, newMsg]);
    setCurrentNodeId(nodeId);
  };

  const handleUserChoice = (choice, targetNodeId) => {
    // Add user message
    setChatHistory(prev => [...prev, { role: 'user', text: choice }]);

    // Find next node
    if (targetNodeId) {
      const targetNode = nodes.find(n => n.data.nodeId === targetNodeId || n.id === targetNodeId);
      if (targetNode) {
        setTimeout(() => processNode(targetNode.id), 500);
      }
    } else {
      // Find connected node via edges
      const edge = edges.find(e => e.source === currentNodeId);
      if (edge) {
        setTimeout(() => processNode(edge.target), 500);
      }
    }
  };

  const resetChat = () => {
    setChatHistory([]);
    const startNode = nodes.find(n => n.data.nodeId === 'START');
    if (startNode) {
      processNode(startNode.id);
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* Preview Header */}
      <div className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 p-4 flex justify-between items-center">
        <div>
          <h3 className="font-bold text-gray-800 dark:text-gray-200">Live Preview</h3>
          <div className="flex items-center text-xs mt-1">
            <span className="w-2 h-2 rounded-full bg-green-500 mr-2"></span>
            <span className="text-gray-500 dark:text-gray-400">Testing Mode</span>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={resetChat} className="text-xs px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-200 dark:hover:bg-gray-600">
            Reset
          </button>
          <button onClick={onClose} className="text-xs px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded hover:bg-red-200 dark:hover:bg-red-900/50">
            Close
          </button>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {chatHistory.map((msg, idx) => (
          <div key={idx} className={`${msg.role === 'user' ? 'flex justify-end' : ''}`}>
            {msg.role === 'bot' ? (
              <div className="w-full">
                <div className="flex items-start gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                    <BotIcon />
                  </div>
                  <div className="flex-1">
                    {msg.type === 'message' && (
                      <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-sm text-sm text-gray-700 dark:text-gray-200">
                        {msg.data.message || 'Message content here'}
                      </div>
                    )}

                    {msg.type === 'data' && (
                      <div className="space-y-2">
                        <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                          Select an option:
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border dark:border-gray-700 cursor-pointer hover:border-blue-400">
                          <div className="font-medium text-sm text-gray-800 dark:text-gray-200">Sample Order #1234</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">Pizza Hut • ₹450</div>
                        </div>
                      </div>
                    )}

                    {msg.type === 'options' && idx === chatHistory.length - 1 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(msg.data.options || '').split('\n').filter(o => o.trim()).map((opt, i) => (
                          <button
                            key={i}
                            onClick={() => handleUserChoice(opt, null)}
                            className="px-3 py-2 bg-white dark:bg-gray-800 border border-blue-300 dark:border-blue-700 text-blue-600 dark:text-blue-400 rounded-full text-sm hover:bg-blue-50 dark:hover:bg-blue-900/30"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}

                    {msg.type === 'action' && (
                      <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-3 rounded-lg">
                        <div className="text-sm font-medium text-green-800 dark:text-green-400">
                          {msg.data.actionType === 'refund' && '✓ Wallet credited'}
                          {msg.data.actionType === 'discount' && '✓ Discount applied'}
                          {msg.data.actionType === 'escalate' && '✓ Agent will contact you'}
                        </div>
                      </div>
                    )}

                    {msg.type === 'condition' && (
                      <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg text-xs text-gray-600 dark:text-gray-400">
                        Evaluating: {msg.data.condition || 'condition'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-blue-500 text-white px-4 py-2 rounded-lg rounded-tr-none text-sm max-w-[80%]">
                {msg.text}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// Main Flow Builder Component
function FlowBuilder() {
  const [nodes, setNodes, onNodesChange] = useNodesState([
    {
      id: '1',
      type: 'message',
      position: { x: 250, y: 100 },
      data: { 
        nodeId: 'START',
        message: 'Hi! How can I help you today?',
        variables: 'userName',
        onChange: handleNodeDataChange,
        onDelete: handleNodeDelete
      },
    },
  ]);
  
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [flowName, setFlowName] = useState('Customer Support Flow');
  const [selectedNodeType, setSelectedNodeType] = useState('message');
  const [showPreview, setShowPreview] = useState(false);

  function handleNodeDataChange(nodeId, field, value) {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return {
            ...node,
            data: { ...node.data, [field]: value },
          };
        }
        return node;
      })
    );
  }

  function handleNodeDelete(nodeId) {
    setNodes((nds) => nds.filter(n => n.id !== nodeId));
    setEdges((eds) => eds.filter(e => e.source !== nodeId && e.target !== nodeId));
  }

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({
      ...params,
      type: 'smoothstep',
      animated: true,
      markerEnd: { type: MarkerType.ArrowClosed },
      style: { stroke: '#6366f1', strokeWidth: 2 }
    }, eds)),
    []
  );

  const addNode = () => {
    const newNode = {
      id: `${Date.now()}`,
      type: selectedNodeType,
      position: { x: Math.random() * 400 + 100, y: Math.random() * 400 + 200 },
      data: {
        nodeId: `${selectedNodeType.toUpperCase()}_${nodes.length + 1}`,
        onChange: handleNodeDataChange,
        onDelete: handleNodeDelete,
        ...(selectedNodeType === 'message' && { message: '', variables: '' }),
        ...(selectedNodeType === 'options' && { options: '' }),
        ...(selectedNodeType === 'data' && { dataType: 'orders', nextNode: '' }),
        ...(selectedNodeType === 'action' && { actionType: 'refund', parameters: '{}' }),
        ...(selectedNodeType === 'condition' && { conditionType: 'if-else', condition: '' }),
      },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  const saveFlow = async () => {
    const flowData = {
      name: flowName,
      nodes: nodes.map(node => ({
        id: node.id,
        nodeId: node.data.nodeId,
        type: node.type,
        position: node.position,
        data: node.data
      })),
      edges: edges,
      createdAt: new Date().toISOString()
    };

    console.log('Flow saved:', JSON.stringify(flowData, null, 2));
    alert('Flow saved successfully! Check console for JSON.');
  };

  return (
    <div className="bg-gray-50 dark:bg-gray-900">
      <Breadcrumb 
        pageTitle="Chatbot Flow Builder" 
        pageDesc="Create and manage your chatbot conversation flows with visual editor"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" style={{ height: 'calc(100vh - 180px)' }}>
        {/* Main Flow Editor */}
        <div className={`${showPreview ? 'lg:col-span-2' : 'lg:col-span-3'} flex flex-col`}>
          <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-white/[0.03] overflow-hidden flex flex-col" style={{ height: '100%' }}>
            {/* Header */}
            <div className="p-4 border-b dark:border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <input
                  type="text"
                  value={flowName}
                  onChange={(e) => setFlowName(e.target.value)}
                  className="px-3 py-2 text-sm border rounded-md bg-white dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200"
                  placeholder="Flow name"
                />
              </div>
              
              <div className="flex gap-2">
                <button
                  onClick={() => setShowPreview(!showPreview)}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 text-sm"
                >
                  <EyeIcon /> {showPreview ? 'Hide' : 'Show'} Preview
                </button>
                <button
                  onClick={saveFlow}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
                >
                  <SaveIcon /> Save Flow
                </button>
              </div>
            </div>

            {/* Toolbar */}
            <div className="p-3 border-b dark:border-gray-800 flex items-center gap-3">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Add Node:</span>
              <select
                value={selectedNodeType}
                onChange={(e) => setSelectedNodeType(e.target.value)}
                className="px-3 py-1.5 border rounded-md text-sm bg-white dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200"
              >
                <option value="message">Message</option>
                <option value="options">User Options</option>
                <option value="data">Show Cards</option>
                <option value="condition">If-Then Condition</option>
                <option value="action">Action</option>
              </select>
              <button
                onClick={addNode}
                className="flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
              >
                <PlusIcon /> Add
              </button>
              
              <div className="ml-auto text-xs text-gray-500 dark:text-gray-400">
                Nodes: {nodes.length} | Connections: {edges.length}
              </div>
            </div>

            {/* Flow Canvas */}
            <div className="flex-1 bg-gray-50 dark:bg-gray-900">
              <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                nodeTypes={nodeTypes}
                fitView
                className="dark:bg-gray-900"
              >
                <Background 
                  color="#94a3b8" 
                  gap={16} 
                  className="dark:opacity-20"
                />
                <Controls className="dark:bg-gray-800 dark:border-gray-700" />
                <MiniMap 
                  nodeColor={(node) => {
                    const colors = {
                      message: '#60a5fa',
                      options: '#4ade80',
                      data: '#c084fc',
                      action: '#fb923c',
                      condition: '#fbbf24'
                    };
                    return colors[node.type] || '#94a3b8';
                  }}
                  className="dark:bg-gray-800"
                />
              </ReactFlow>
            </div>

            {/* Legend */}
            <div className="p-3 border-t dark:border-gray-800 flex flex-wrap gap-4 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-400 rounded"></div>
                <span className="text-gray-600 dark:text-gray-400">Message</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-400 rounded"></div>
                <span className="text-gray-600 dark:text-gray-400">Options</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-purple-400 rounded"></div>
                <span className="text-gray-600 dark:text-gray-400">Cards</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-400 rounded"></div>
                <span className="text-gray-600 dark:text-gray-400">Condition</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-orange-400 rounded"></div>
                <span className="text-gray-600 dark:text-gray-400">Action</span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Preview Panel */}
        {showPreview && (
          <div className="lg:col-span-1">
            <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-white/[0.03] overflow-hidden" style={{ height: '100%' }}>
              <LivePreview nodes={nodes} edges={edges} onClose={() => setShowPreview(false)} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default FlowBuilder;