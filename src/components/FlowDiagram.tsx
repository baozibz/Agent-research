import { useId } from 'react';
import type { DiagramSpec, DiagramTone } from '../data/diagrams';
import {
  GROUP_TONE_STYLES,
  NODE_TONE_STYLES,
  computeEdgeGeometry,
  type ComputedEdgeGeometry,
} from '../utils/diagramRenderer';

interface FlowDiagramProps {
  spec: DiagramSpec;
  className?: string;
}

export function FlowDiagram({ spec, className = '' }: FlowDiagramProps) {
  const uid = useId().replace(/:/g, '');
  const nodeMap = new Map(spec.nodes.map((node) => [node.id, node]));
  const edges = spec.edges
    .map((edge) => computeEdgeGeometry(edge, nodeMap))
    .filter((item): item is ComputedEdgeGeometry => item !== null);

  return (
    <figure className={`rounded-lg border border-[#E5DFD3] bg-[#FBF9F5] p-4 ${className}`}>
      <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
        <figcaption className="text-xs font-semibold text-[#1C1917]">{spec.title}</figcaption>
        <span className="text-[11px] text-[#78716C]">架构流向示意图</span>
      </div>

      <div className="overflow-x-auto rounded-md border border-[#E5DFD3] bg-[#FFFFFF]">
        <svg
          viewBox={`0 0 ${spec.width} ${spec.height}`}
          role="img"
          aria-label={spec.title}
          className="h-auto w-full min-w-[680px] block"
        >
          <defs>
            {(Object.keys(NODE_TONE_STYLES) as DiagramTone[]).map((tone) => {
              const style = NODE_TONE_STYLES[tone];
              return (
                <marker
                  key={tone}
                  id={`${uid}-${style.markerId}`}
                  viewBox="0 0 10 10"
                  refX="8.5"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={style.edgeColor} />
                </marker>
              );
            })}
          </defs>

          {(spec.groups ?? []).map((group) => {
            const gStyle = GROUP_TONE_STYLES[group.tone ?? 'neutral'];
            return (
              <g key={group.id}>
                <rect
                  x={group.x}
                  y={group.y}
                  width={group.w}
                  height={group.h}
                  rx="6"
                  fill={gStyle.fill}
                  stroke={gStyle.stroke}
                  strokeWidth="1"
                  strokeDasharray="4 3"
                />
                <text
                  x={group.x + 12}
                  y={group.y + 18}
                  fontSize="11"
                  fontWeight="600"
                  fill={gStyle.labelColor}
                >
                  {group.label}
                </text>
              </g>
            );
          })}

          {edges.map(({ d, style, edge }, idx) => (
            <path
              key={`${edge.from}-${edge.to}-${idx}`}
              d={d}
              fill="none"
              stroke={style.edgeColor}
              strokeWidth="1.5"
              strokeDasharray={edge.dashed ? '4 3' : undefined}
              markerEnd={`url(#${uid}-${style.markerId})`}
            />
          ))}

          {spec.nodes.map((node) => {
            const style = NODE_TONE_STYLES[node.tone ?? 'default'];
            const sublines = node.sublines ?? [];
            const lineCount = 1 + sublines.length;
            const cx = node.x + node.w / 2;
            const startY =
              lineCount === 1
                ? node.y + node.h / 2 + 4
                : lineCount === 2
                  ? node.y + node.h / 2 - 4
                  : node.y + node.h / 2 - 11;

            return (
              <g key={node.id}>
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.w}
                  height={node.h}
                  rx="6"
                  fill={style.fill}
                  stroke={style.stroke}
                  strokeWidth="1.4"
                />
                <text
                  x={cx}
                  y={startY}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="600"
                  fill={style.titleColor}
                >
                  {node.title}
                </text>
                {sublines.map((line, idx) => (
                  <text
                    key={`${node.id}-sub-${idx}`}
                    x={cx}
                    y={startY + 15 + idx * 13}
                    textAnchor="middle"
                    fontSize="10.5"
                    fill={style.subColor}
                  >
                    {line}
                  </text>
                ))}
              </g>
            );
          })}

          {edges
            .filter((item) => Boolean(item.edge.label))
            .map(({ labelPoint, labelWidth, style, edge }, idx) => (
              <g key={`label-${edge.from}-${edge.to}-${idx}`}>
                <rect
                  x={labelPoint.x - labelWidth / 2}
                  y={labelPoint.y - 9}
                  width={labelWidth}
                  height="18"
                  rx="3"
                  fill="#FFFFFF"
                  stroke={style.edgeColor}
                  strokeWidth="0.6"
                  opacity="0.96"
                />
                <text
                  x={labelPoint.x}
                  y={labelPoint.y + 3.5}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="500"
                  fill={style.edgeColor}
                >
                  {edge.label}
                </text>
              </g>
            ))}
        </svg>
      </div>

      <p className="mt-2 text-[11.5px] leading-relaxed text-[#57534E]">{spec.caption}</p>
    </figure>
  );
}
