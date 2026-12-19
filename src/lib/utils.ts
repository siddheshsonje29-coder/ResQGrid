import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { InfrastructureStatus } from '@/core/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const STATUS_STYLE: Record<
  InfrastructureStatus,
  {
    label: string;
    shortLabel: string;
    hex: string;
    badgeClass: string;
    dotClass: string;
    borderClass: string;
    glowClass: string;
  }
> = {
  operational: {
    label: 'Operational',
    shortLabel: 'Operational',
    hex: '#22C55E',
    badgeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
    dotClass: 'bg-emerald-400',
    borderClass: 'border-emerald-500/40',
    glowClass: '',
  },
  simulated_outage: {
    label: 'Simulated Outage',
    shortLabel: 'Outage',
    hex: '#EF4444',
    badgeClass: 'bg-red-500/20 text-red-400 border-red-500/50',
    dotClass: 'bg-red-500',
    borderClass: 'border-red-500',
    glowClass: 'shadow-glow-red',
  },
  critical_risk: {
    label: 'Critical Risk',
    shortLabel: 'Critical',
    hex: '#F97316',
    badgeClass: 'bg-orange-500/20 text-orange-400 border-orange-500/50',
    dotClass: 'bg-orange-400',
    borderClass: 'border-orange-500/90',
    glowClass: 'shadow-[0_0_16px_rgba(249,115,22,0.28)]',
  },
  potentially_affected: {
    label: 'Potentially Affected',
    shortLabel: 'Affected',
    hex: '#F59E0B',
    badgeClass: 'bg-amber-500/15 text-amber-400 border-amber-500/45',
    dotClass: 'bg-amber-400',
    borderClass: 'border-amber-500/80',
    glowClass: 'shadow-glow-amber',
  },
  recovery_in_progress: {
    label: 'Recovery In Progress',
    shortLabel: 'Recovering',
    hex: '#00D4FF',
    badgeClass: 'bg-cyan-500/15 text-[#00D4FF] border-cyan-400/50',
    dotClass: 'bg-[#00D4FF]',
    borderClass: 'border-[#00D4FF]/80',
    glowClass: 'shadow-glow-cyan',
  },
  restored: {
    label: 'Restored',
    shortLabel: 'Restored',
    hex: '#3B82F6',
    badgeClass: 'bg-blue-500/15 text-blue-400 border-blue-500/45',
    dotClass: 'bg-blue-400',
    borderClass: 'border-blue-500/70',
    glowClass: '',
  },
};

export function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  return new Date(iso).toLocaleDateString();
}

export function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
