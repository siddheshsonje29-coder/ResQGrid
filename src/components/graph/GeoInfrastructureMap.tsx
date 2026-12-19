import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { CATEGORY_META, NODE_BY_ID, NOVA_CITY_EDGES, NOVA_CITY_NODES } from '@/core/dataset';
import type { SimulationResult } from '@/core/types';
import { STATUS_STYLE } from '@/lib/utils';

export function GeoInfrastructureMap({
  simulation,
  selectedNodeId,
  onSelectNode,
}: {
  simulation: SimulationResult;
  selectedNodeId?: string | null;
  onSelectNode?: (id: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [19.085, 72.878],
      zoom: 12,
      zoomControl: true,
      attributionControl: true,
    });

    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap contributors · Fictional Nova City Overlay',
    });
    tileLayer.addTo(map);
    const tilePane = map.getPane('tilePane');
    tilePane?.classList.add('dark-tiles');

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = layerRef.current;
    if (!group) return;
    group.clearLayers();

    // Draw dependency polylines
    for (const e of NOVA_CITY_EDGES) {
      const src = NODE_BY_ID[e.source];
      const tgt = NODE_BY_ID[e.target];
      if (!src || !tgt) continue;
      const es = simulation.edgeStates[e.id];
      const active = es?.activePropagation;

      L.polyline(
        [
          [src.metadata.lat, src.metadata.lng],
          [tgt.metadata.lat, tgt.metadata.lng],
        ],
        {
          color: active ? (es.propagatedSignal >= 0.65 ? '#EF4444' : '#F59E0B') : '#3B82F6',
          weight: active ? 3 : 1.6,
          opacity: active ? 0.9 : 0.42,
          dashArray: active ? '6 6' : undefined,
        },
      ).addTo(group);
    }

    // Draw nodes as styled circle markers
    for (const n of NOVA_CITY_NODES) {
      const s = simulation.nodeStates[n.id];
      const statusMeta = STATUS_STYLE[s.status];
      const cat = CATEGORY_META[n.category];
      const isSelected = selectedNodeId === n.id;

      const marker = L.circleMarker([n.metadata.lat, n.metadata.lng], {
        radius: isSelected ? 12 : s.status === 'simulated_outage' ? 11 : 8.5,
        fillColor: statusMeta.hex,
        color: isSelected ? '#00D4FF' : '#0B1220',
        weight: isSelected ? 3 : 2,
        opacity: 1,
        fillOpacity: 0.92,
      });

      marker.bindTooltip(
        `<div style="font-size:11px;line-height:1.35">
          <strong>${n.name}</strong><br/>
          <span>${cat.label} · ${statusMeta.label}</span><br/>
          <span>Impact: ${s.impactScore}/100 · Crit: ${n.criticalityScore}</span>
        </div>`,
        { direction: 'top', offset: [0, -8] },
      );

      marker.on('click', () => {
        onSelectNode?.(n.id);
      });

      marker.addTo(group);
    }
  }, [onSelectNode, selectedNodeId, simulation]);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl border border-[#1F314D]">
      <div ref={containerRef} className="h-full w-full" />
      <div className="pointer-events-none absolute left-3 top-3 z-[400] rounded-lg border border-amber-500/35 bg-[#0D1526]/90 px-3 py-1.5 text-[11px] text-amber-200 backdrop-blur">
        Simulated Geographic Overlay — Fictional Nova City Coordinates (Not real facilities)
      </div>
    </div>
  );
}
