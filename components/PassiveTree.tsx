'use client';

import { useState, useRef } from 'react';
import { useBuildStore } from '@/lib/store/buildStore';
import passivesData from '@/lib/data/passives.json';

interface PassiveNode {
  id: string;
  name: string;
  type: string;
  stats: string[];
  x: number;
  y: number;
  connections: string[];
}

const nodes: PassiveNode[] = passivesData as PassiveNode[];

export default function PassiveTree() {
  const { allocatedPassives, togglePassive } = useBuildStore();
  const [tooltip, setTooltip] = useState<{ node: PassiveNode; x: number; y: number } | null>(null);
  const [viewBox, setViewBox] = useState({ x: 0, y: 100, w: 800, h: 800 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement>(null);

  const getNodeColor = (node: PassiveNode) => {
    const isAllocated = allocatedPassives.includes(node.id);
    if (isAllocated) return '#c8a96e';
    if (node.type === 'keystone') return '#e8c98e';
    if (node.type === 'notable') return '#8a8aaa';
    return '#3a3a5a';
  };

  const getNodeSize = (node: PassiveNode) => {
    if (node.type === 'keystone') return 18;
    if (node.type === 'notable') return 14;
    return 10;
  };

  const handleNodeClick = (node: PassiveNode) => {
    togglePassive(node.id);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as Element).tagName === 'circle') return;
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = (e.clientX - dragStart.x) * (viewBox.w / 800);
    const dy = (e.clientY - dragStart.y) * (viewBox.h / 800);
    setViewBox(v => ({ ...v, x: v.x - dx, y: v.y - dy }));
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 1.1 : 0.9;
    setViewBox(v => ({
      x: v.x + (v.w * (1 - factor)) / 2,
      y: v.y + (v.h * (1 - factor)) / 2,
      w: v.w * factor,
      h: v.h * factor,
    }));
  };

  const allocatedCount = allocatedPassives.length;

  return (
    <div className="poe-card p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="section-header mb-0">Passive Skill Tree</div>
        <div className="flex items-center gap-3">
          <span className="text-sm" style={{ color: '#6b6b8a' }}>
            <span style={{ color: '#c8a96e' }}>{allocatedCount}</span> / 120 points
          </span>
          <button
            onClick={() => setViewBox({ x: 0, y: 100, w: 800, h: 800 })}
            className="poe-btn text-xs px-2 py-1"
          >
            Reset View
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex gap-4 mb-3 text-xs" style={{ color: '#6b6b8a' }}>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full inline-block" style={{ background: '#3a3a5a', border: '2px solid #4a4a6a' }} />
          Normal
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full inline-block" style={{ background: '#3a3a5a', border: '2px solid #c8a96e' }} />
          Notable
        </span>
        <span className="flex items-center gap-1">
          <span className="w-4 h-4 rounded-full inline-block" style={{ background: '#3a3a5a', border: '3px solid #e8c98e' }} />
          Keystone
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full inline-block" style={{ background: '#c8a96e' }} />
          Allocated
        </span>
      </div>

      {/* SVG Tree */}
      <div className="relative overflow-hidden rounded" style={{ background: '#050508', height: '500px' }}>
        <svg
          ref={svgRef}
          width="100%"
          height="100%"
          viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={() => setIsDragging(false)}
          onMouseLeave={() => { setIsDragging(false); setTooltip(null); }}
          onWheel={handleWheel}
          style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
        >
          {/* Connection lines */}
          {nodes.map(node =>
            node.connections.map(connId => {
              const connNode = nodes.find(n => n.id === connId);
              if (!connNode) return null;
              const isActive = allocatedPassives.includes(node.id) && allocatedPassives.includes(connId);
              return (
                <line
                  key={`${node.id}-${connId}`}
                  x1={node.x}
                  y1={node.y}
                  x2={connNode.x}
                  y2={connNode.y}
                  stroke={isActive ? '#c8a96e60' : '#2a2a3a'}
                  strokeWidth={isActive ? 2 : 1}
                />
              );
            })
          )}

          {/* Nodes */}
          {nodes.map(node => {
            const isAllocated = allocatedPassives.includes(node.id);
            const size = getNodeSize(node);
            const color = getNodeColor(node);
            
            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={size}
                  fill={isAllocated ? color : '#0a0a12'}
                  stroke={color}
                  strokeWidth={node.type === 'keystone' ? 3 : node.type === 'notable' ? 2 : 1.5}
                  style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                  onClick={() => handleNodeClick(node)}
                  onMouseEnter={(e) => {
                    const rect = svgRef.current?.getBoundingClientRect();
                    if (rect) {
                      setTooltip({ node, x: e.clientX - rect.left, y: e.clientY - rect.top });
                    }
                  }}
                  onMouseLeave={() => setTooltip(null)}
                />
                {isAllocated && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={size + 4}
                    fill="none"
                    stroke="#c8a96e"
                    strokeWidth="1"
                    opacity="0.3"
                    style={{ pointerEvents: 'none' }}
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Tooltip */}
        {tooltip && (
          <div
            className="poe-tooltip absolute pointer-events-none"
            style={{
              left: Math.min(tooltip.x + 10, 600),
              top: Math.min(tooltip.y - 10, 400),
              zIndex: 100,
            }}
          >
            <div className="font-bold mb-1" style={{ color: '#c8a96e' }}>{tooltip.node.name}</div>
            <div className="text-xs mb-1" style={{ color: '#6b6b8a', textTransform: 'capitalize' }}>
              {tooltip.node.type} Node
            </div>
            {tooltip.node.stats.map((stat, i) => (
              <div key={i} className="text-xs" style={{ color: '#8a8aaa' }}>{stat}</div>
            ))}
          </div>
        )}
      </div>

      <p className="text-xs mt-2" style={{ color: '#4a4a6a' }}>
        Scroll to zoom • Drag to pan • Click nodes to allocate
      </p>
    </div>
  );
}
