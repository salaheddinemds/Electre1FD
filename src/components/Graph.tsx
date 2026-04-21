import React, { useEffect, useRef } from 'react';

interface SurclassementGraphProps {
  surclassementMatrix: number[][];
  alternatives: string[];
  kernel: string[];
}

export const SurclassementGraph: React.FC<SurclassementGraphProps> = ({
  surclassementMatrix,
  alternatives,
  kernel,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  const numNodes = alternatives.length;
  const centerX = 250;
  const centerY = 200;
  const radius = 130;

  const nodePositions = Array.from({ length: numNodes }, (_, i) => {
    const angle = (2 * Math.PI * i) / numNodes - Math.PI / 2;
    return {
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle),
    };
  });

  const edges: { from: number; to: number }[] = [];
  for (let i = 0; i < numNodes; i++) {
    for (let j = 0; j < numNodes; j++) {
      if (i !== j && surclassementMatrix[i][j] === 1) {
        edges.push({ from: i, to: j });
      }
    }
  }

  const getArrowPath = (from: number, to: number) => {
    const fromPos = nodePositions[from];
    const toPos = nodePositions[to];

    const dx = toPos.x - fromPos.x;
    const dy = toPos.y - fromPos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    const nodeRadius = 28;
    const startX = fromPos.x + (dx / distance) * nodeRadius;
    const startY = fromPos.y + (dy / distance) * nodeRadius;
    const endX = toPos.x - (dx / distance) * (nodeRadius + 8);
    const endY = toPos.y - (dy / distance) * (nodeRadius + 8);

    const midX = (startX + endX) / 2;
    const midY = (startY + endY) / 2;

    const perpX = -dy / distance;
    const perpY = dx / distance;
    const curvature = 20;

    const controlX = midX + perpX * curvature;
    const controlY = midY + perpY * curvature;

    return `M ${startX} ${startY} Q ${controlX} ${controlY} ${endX} ${endY}`;
  };

  const getArrowEnd = (from: number, to: number) => {
    const fromPos = nodePositions[from];
    const toPos = nodePositions[to];

    const dx = toPos.x - fromPos.x;
    const dy = toPos.y - fromPos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    const nodeRadius = 28;
    const endX = toPos.x - (dx / distance) * (nodeRadius + 8);
    const endY = toPos.y - (dy / distance) * (nodeRadius + 8);

    const angle = Math.atan2(dy, dx);

    return `translate(${endX}, ${endY}) rotate(${(angle * 180) / Math.PI})`;
  };

  return (
    <div className="flex justify-center">
      <svg
        ref={svgRef}
        width="500"
        height="400"
        className="border border-gray-200 rounded-lg bg-gray-50"
      >
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="#3b82f6" />
          </marker>
          <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="2" dy="2" stdDeviation="2" floodOpacity="0.3" />
          </filter>
        </defs>

        {edges.map((edge, idx) => (
          <g key={idx}>
            <path
              d={getArrowPath(edge.from, edge.to)}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="2"
              markerEnd="url(#arrowhead)"
            />
          </g>
        ))}

        {alternatives.map((alt, i) => {
          const pos = nodePositions[i];
          const isInKernel = kernel.includes(alt);

          return (
            <g key={i}>
              <circle
                cx={pos.x}
                cy={pos.y}
                r="28"
                fill={isInKernel ? '#10b981' : '#3b82f6'}
                stroke={isInKernel ? '#059669' : '#2563eb'}
                strokeWidth="3"
                filter="url(#shadow)"
              />
              <text
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="white"
                fontWeight="bold"
                fontSize="14"
              >
                {alt}
              </text>
            </g>
          );
        })}

        <g transform="translate(20, 360)">
          <circle cx="10" cy="10" r="8" fill="#10b981" />
          <text x="25" y="14" fontSize="12" fill="#374151">
            Noyau
          </text>
          <circle cx="100" cy="10" r="8" fill="#3b82f6" />
          <text x="115" y="14" fontSize="12" fill="#374151">
            Alternative
          </text>
          <line x1="190" y1="10" x2="230" y2="10" stroke="#3b82f6" strokeWidth="2" />
          <polygon points="230,6 240,10 230,14" fill="#3b82f6" />
          <text x="245" y="14" fontSize="12" fill="#374151">
            Surclassement
          </text>
        </g>
      </svg>
    </div>
  );
};
