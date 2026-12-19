import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Edge,
  type Node,
  type ReactFlowInstance,
} from '@xyflow/react';
import { NOVA_CITY_EDGES, NOVA_CITY_NODES } from '@/core/dataset';
import type {
  InfrastructureCategory,
  InfrastructureStatus,
  SimulationResult,
} from '@/core/types';
import { STATUS_STYLE } from '@/lib/utils';
import { InfrastructureNodeCard, type InfraFlowNodeData } from './InfrastructureNodeCard';

const nodeTypes = {
  infraNode: InfrastructureNodeCard,
};

export interface InfrastructureGraphProps {
  simulation: SimulationResult;
  visibleCascadeLevel?: number;
  selectedNodeId?: string | null;
  onSelectNode?: (nodeId: string | null) => void;
  searchQuery?: string;
  categoryFilter?: InfrastructureCategory | 'all';
  statusFilter?: InfrastructureStatus | 'all';
  highlightAffectedOnly?: boolean;
  highlightCriticalOnly?: boolean;
  showCriticalityLayer?: boolean;
  showEdgeLabels?: boolean;
  compact?: boolean;
  resetSignal?: number;
}

export function InfrastructureGraph({
  simulation,
  visibleCascadeLevel = 10,
  selectedNodeId = null,
  onSelectNode,
  searchQuery = '',
  categoryFilter = 'all',
  statusFilter = 'all',
  highlightAffectedOnly = false,
  highlightCriticalOnly = false,
  showCriticalityLayer = false,
  showEdgeLabels = false,
  compact = false,
  resetSignal = 0,
}: InfrastructureGraphProps) {
  const [rfInstance, setRfInstance] = useState<ReactFlowInstance<Node, Edge> | null>(null);

  const neighborIds = useMemo(() => {
    const set = new Set<string>();
    if (!selectedNodeId) return set;
    for (const e of NOVA_CITY_EDGES) {
      if (e.source === selectedNodeId) set.add(e.target);
      if (e.target === selectedNodeId) set.add(e.source);
    }
    return set;
  }, [selectedNodeId]);

  const computedNodes = useMemo<Node[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    return NOVA_CITY_NODES.map((infraNode) => {
      const simState = simulation.nodeStates[infraNode.id];
      const revealNode =
        simState.cascadeLevel === null || simState.cascadeLevel <= visibleCascadeLevel;
      const displayStatus: InfrastructureStatus = revealNode
        ? simState.status
        : 'operational';
      const displayCascadeLevel = revealNode ? simState.cascadeLevel : null;

      let dimmed = false;
      if (q && !infraNode.name.toLowerCase().includes(q) && !infraNode.shortName.toLowerCase().includes(q) && !infraNode.category.toLowerCase().includes(q)) {
        dimmed = true;
      }
      if (categoryFilter !== 'all' && infraNode.category !== categoryFilter) {
        dimmed = true;
      }
      if (statusFilter !== 'all' && displayStatus !== statusFilter) {
        dimmed = true;
      }
      if (
        highlightAffectedOnly &&
        displayStatus !== 'simulated_outage' &&
        displayStatus !== 'critical_risk' &&
        displayStatus !== 'potentially_affected'
      ) {
        dimmed = true;
      }
      if (
        highlightCriticalOnly &&
        displayStatus !== 'simulated_outage' &&
        displayStatus !== 'critical_risk' &&
        infraNode.criticalityScore < 90
      ) {
        dimmed = true;
      }
      if (selectedNodeId && selectedNodeId !== infraNode.id && !neighborIds.has(infraNode.id) && !q && categoryFilter === 'all' && statusFilter === 'all') {
        dimmed = true;
      }

      const data: InfraFlowNodeData = {
        infraNode,
        simState,
        displayStatus,
        displayCascadeLevel,
        dimmed,
        isSelected: selectedNodeId === infraNode.id,
        isNeighbor: neighborIds.has(infraNode.id),
        showCriticalityLayer,
      };

      return {
        id: infraNode.id,
        type: 'infraNode',
        position: infraNode.layout,
        data,
        draggable: !compact,
      };
    });
  }, [
    categoryFilter,
    compact,
    highlightAffectedOnly,
    highlightCriticalOnly,
    neighborIds,
    searchQuery,
    selectedNodeId,
    showCriticalityLayer,
    simulation,
    statusFilter,
    visibleCascadeLevel,
  ]);

  const computedEdges = useMemo<Edge[]>(() => {
    return NOVA_CITY_EDGES.map((e) => {
      const edgeState = simulation.edgeStates[e.id];
      const revealed =
        edgeState?.activePropagation &&
        edgeState.propagationLevel !== null &&
        edgeState.propagationLevel <= visibleCascadeLevel;

      const isSelectedEdge =
        selectedNodeId && (e.source === selectedNodeId || e.target === selectedNodeId);

      const strokeColor = revealed
        ? edgeState.propagatedSignal >= 0.65
          ? '#EF4444'
          : '#F59E0B'
        : isSelectedEdge
          ? '#00D4FF'
          : edgeState?.bufferedByRedundancy
            ? '#3B82F6'
            : '#2A4166';

      const dimmed =
        Boolean(selectedNodeId && !isSelectedEdge) &&
        !revealed;

      return {
        id: e.id,
        source: e.source,
        target: e.target,
        type: 'smoothstep',
        animated: Boolean(revealed),
        className: revealed ? 'animated-cascade' : undefined,
        label: showEdgeLabels || isSelectedEdge ? e.label : undefined,
        labelStyle: {
          fill: '#CBD5E1',
          fontSize: 10,
          fontWeight: 500,
        },
        labelBgStyle: {
          fill: '#0D1526',
          fillOpacity: 0.92,
          stroke: '#2B4266',
        },
        labelBgPadding: [5, 3],
        labelBgBorderRadius: 4,
        style: {
          stroke: strokeColor,
          strokeWidth: revealed ? 2.6 : isSelectedEdge ? 2.2 : 1.5,
          opacity: dimmed ? 0.2 : revealed ? 0.95 : isSelectedEdge ? 0.95 : 0.58,
          strokeDasharray: edgeState?.bufferedByRedundancy && !revealed ? '4 4' : undefined,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: strokeColor,
          width: 15,
          height: 15,
        },
      };
    });
  }, [selectedNodeId, showEdgeLabels, simulation, visibleCascadeLevel]);

  const [nodes, setNodes, onNodesChange] = useNodesState(computedNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(computedEdges);

  useEffect(() => {
    setNodes(computedNodes);
  }, [computedNodes, setNodes]);

  useEffect(() => {
    setEdges(computedEdges);
  }, [computedEdges, setEdges]);

  useEffect(() => {
    if (resetSignal > 0 && rfInstance) {
      setNodes(computedNodes);
      window.setTimeout(() => {
        rfInstance.fitView({ padding: 0.16, duration: 420 });
      }, 40);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      onSelectNode?.(node.id);
    },
    [onSelectNode],
  );

  const handlePaneClick = useCallback(() => {
    onSelectNode?.(null);
  }, [onSelectNode]);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl border border-[#1F314D] bg-[#0B1220]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        onPaneClick={handlePaneClick}
        onInit={setRfInstance}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: compact ? 0.12 : 0.16 }}
        minZoom={0.25}
        maxZoom={1.7}
        proOptions={{ hideAttribution: true }}
        nodesConnectable={false}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1.2}
          color="#1E314E"
        />
        {!compact && <Controls position="bottom-left" />}
        {!compact && (
          <MiniMap
            className="hidden sm:block"
            position="bottom-right"
            nodeColor={(n) => {
              const d = n.data as unknown as InfraFlowNodeData;
              return STATUS_STYLE[d?.displayStatus ?? 'operational'].hex;
            }}
            maskColor="rgba(11, 18, 32, 0.72)"
            pannable
            zoomable
          />
        )}
      </ReactFlow>
    </div>
  );
}
