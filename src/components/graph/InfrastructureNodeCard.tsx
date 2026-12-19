import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { CATEGORY_META } from '@/core/dataset';
import type { InfrastructureNode, NodeSimulationState } from '@/core/types';
import { cn, STATUS_STYLE } from '@/lib/utils';
import { CategoryIcon } from '@/components/CategoryIcon';

export interface InfraFlowNodeData extends Record<string, unknown> {
  infraNode: InfrastructureNode;
  simState: NodeSimulationState;
  displayStatus: NodeSimulationState['status'];
  displayCascadeLevel: number | null;
  dimmed: boolean;
  isSelected: boolean;
  isNeighbor: boolean;
  showCriticalityLayer: boolean;
}

function InfrastructureNodeCardComponent({ data }: NodeProps) {
  const {
    infraNode,
    simState,
    displayStatus,
    displayCascadeLevel,
    dimmed,
    isSelected,
    isNeighbor,
    showCriticalityLayer,
  } = data as unknown as InfraFlowNodeData;

  const cat = CATEGORY_META[infraNode.category];
  const statusMeta = STATUS_STYLE[displayStatus];
  const impactLevelLabel =
    displayStatus === 'operational' || displayStatus === 'restored'
      ? 'Low'
      : simState.impactScore >= 70
        ? 'Severe'
        : simState.impactScore >= 45
          ? 'High'
          : 'Moderate';

  return (
    <div
      className={cn(
        'group relative w-[228px] rounded-xl border bg-[#111C2E]/95 p-3 text-left transition-all duration-300 backdrop-blur',
        statusMeta.borderClass,
        statusMeta.glowClass,
        displayStatus === 'simulated_outage' && 'animate-pulse-node',
        isSelected && 'ring-2 ring-[#00D4FF] ring-offset-2 ring-offset-[#0B1220]',
        isNeighbor && !isSelected && 'ring-1 ring-[#00D4FF]/60',
        dimmed && 'opacity-25 saturate-50',
      )}
    >
      {/* Left accent strip for category */}
      <span
        className="absolute bottom-3 left-0 top-3 w-1 rounded-r-full"
        style={{ backgroundColor: cat.color }}
      />

      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-2 !border-[#0B1220] !bg-[#3B82F6]"
      />

      <div className="pl-2">
        {/* Top Row: Icon + Category + Level Badge */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <span
              className={cn(
                'flex h-6 w-6 shrink-0 items-center justify-center rounded-md border',
                cat.bgClass,
                cat.borderClass,
                cat.textClass,
              )}
            >
              <CategoryIcon category={infraNode.category} className="h-3.5 w-3.5" />
            </span>
            <span className="truncate font-mono text-[10px] font-medium uppercase tracking-wider text-slate-400">
              {cat.label}
            </span>
          </div>

          {displayCascadeLevel !== null && (
            <span
              className={cn(
                'shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold',
                displayCascadeLevel === 0
                  ? 'bg-red-500/25 text-red-300'
                  : displayCascadeLevel === 1
                    ? 'bg-orange-500/25 text-orange-300'
                    : 'bg-amber-500/20 text-amber-300',
              )}
            >
              L{displayCascadeLevel}
            </span>
          )}
        </div>

        {/* Name */}
        <p className="mt-2 truncate text-[13px] font-semibold leading-tight text-white">
          {infraNode.shortName}
        </p>

        {/* Status Pill */}
        <div className="mt-2 flex items-center justify-between gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium',
              statusMeta.badgeClass,
            )}
          >
            <span className={cn('h-1.5 w-1.5 rounded-full', statusMeta.dotClass)} />
            {statusMeta.shortLabel}
          </span>
          <span className="font-mono text-[10px] text-slate-400">
            {simState.upstreamCount}→{simState.downstreamCount} deps
          </span>
        </div>

        {/* Criticality / Impact Footer */}
        <div className="mt-2.5 flex items-center justify-between border-t border-[#1F314D] pt-2 text-[10px]">
          <span className="text-slate-400">
            Crit:{' '}
            <strong
              className={cn(
                'font-mono',
                showCriticalityLayer && infraNode.criticalityScore >= 90
                  ? 'text-[#00D4FF]'
                  : 'text-slate-200',
              )}
            >
              {infraNode.criticalityScore}
            </strong>
          </span>
          <span className="text-slate-400">
            Impact:{' '}
            <strong
              className={cn(
                'font-mono',
                impactLevelLabel === 'Severe'
                  ? 'text-red-400'
                  : impactLevelLabel === 'High'
                    ? 'text-orange-400'
                    : impactLevelLabel === 'Moderate'
                      ? 'text-amber-400'
                      : 'text-emerald-400',
              )}
            >
              {impactLevelLabel}
            </strong>
          </span>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-2 !border-[#0B1220] !bg-[#00D4FF]"
      />
    </div>
  );
}

export const InfrastructureNodeCard = memo(InfrastructureNodeCardComponent);
