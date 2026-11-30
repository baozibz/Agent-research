import type {
  BoxSide,
  DiagramEdge,
  DiagramGroup,
  DiagramNode,
  DiagramSpec,
  DiagramTone,
  GroupTone,
} from '../data/diagrams';

export interface ToneStyle {
  fill: string;
  stroke: string;
  titleColor: string;
  subColor: string;
  edgeColor: string;
  markerId: string;
}

export const NODE_TONE_STYLES: Record<DiagramTone, ToneStyle> = {
  default: {
    fill: '#FFFFFF',
    stroke: '#D6CEBE',
    titleColor: '#1C1917',
    subColor: '#57534E',
    edgeColor: '#78716C',
    markerId: 'arrow-default',
  },
  primary: {
    fill: '#EFF6FF',
    stroke: '#1E3A8A',
    titleColor: '#1E3A8A',
    subColor: '#1E40AF',
    edgeColor: '#1E3A8A',
    markerId: 'arrow-primary',
  },
  terracotta: {
    fill: '#FFF7ED',
    stroke: '#9A3412',
    titleColor: '#9A3412',
    subColor: '#7C2D12',
    edgeColor: '#9A3412',
    markerId: 'arrow-terracotta',
  },
  forest: {
    fill: '#F0FDF4',
    stroke: '#14532D',
    titleColor: '#14532D',
    subColor: '#166534',
    edgeColor: '#14532D',
    markerId: 'arrow-forest',
  },
  warn: {
    fill: '#FEF2F2',
    stroke: '#B91C1C',
    titleColor: '#991B1B',
    subColor: '#B91C1C',
    edgeColor: '#B91C1C',
    markerId: 'arrow-warn',
  },
  dark: {
    fill: '#1C1917',
    stroke: '#1C1917',
    titleColor: '#FBF9F5',
    subColor: '#D6CEBE',
    edgeColor: '#1C1917',
    markerId: 'arrow-dark',
  },
};

export const GROUP_TONE_STYLES: Record<
  GroupTone,
  { fill: string; stroke: string; labelColor: string }
> = {
  neutral: { fill: '#FBF9F5', stroke: '#D6CEBE', labelColor: '#57534E' },
  blue: { fill: '#F8FAFC', stroke: '#93C5FD', labelColor: '#1E3A8A' },
  terracotta: { fill: '#FFFBF7', stroke: '#FDBA74', labelColor: '#9A3412' },
  forest: { fill: '#F7FEF9', stroke: '#86EFAC', labelColor: '#14532D' },
};

export interface Point {
  x: number;
  y: number;
}

export interface ComputedEdgeGeometry {
  d: string;
  labelPoint: Point;
  labelWidth: number;
  style: ToneStyle;
  edge: DiagramEdge;
}

export function getAnchorPoint(node: DiagramNode, side: BoxSide): Point {
  switch (side) {
    case 'left':
      return { x: node.x, y: node.y + node.h / 2 };
    case 'right':
      return { x: node.x + node.w, y: node.y + node.h / 2 };
    case 'top':
      return { x: node.x + node.w / 2, y: node.y };
    case 'bottom':
      return { x: node.x + node.w / 2, y: node.y + node.h };
  }
}

export function estimateLabelWidth(label: string): number {
  let units = 0;
  for (const ch of label) {
    units += ch.charCodeAt(0) > 127 ? 1.8 : 1.0;
  }
  return Math.max(34, Math.round(units * 5.9 + 10));
}

export function computeEdgeGeometry(
  edge: DiagramEdge,
  nodeMap: Map<string, DiagramNode>
): ComputedEdgeGeometry | null {
  const fromNode = nodeMap.get(edge.from);
  const toNode = nodeMap.get(edge.to);
  if (!fromNode || !toNode) return null;

  const fromSide: BoxSide = edge.fromSide ?? 'right';
  const toSide: BoxSide = edge.toSide ?? 'left';
  const p1 = getAnchorPoint(fromNode, fromSide);
  const p2 = getAnchorPoint(toNode, toSide);
  const route = edge.route ?? 'straight';
  const offset = edge.curveOffset ?? 24;
  const style = NODE_TONE_STYLES[edge.tone ?? 'default'];

  let d = '';
  let labelPoint: Point = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };

  if (route === 'ortho-hv') {
    const midX = Math.round((p1.x + p2.x) / 2);
    d = `M ${p1.x} ${p1.y} L ${midX} ${p1.y} L ${midX} ${p2.y} L ${p2.x} ${p2.y}`;
    labelPoint = { x: midX, y: (p1.y + p2.y) / 2 };
  } else if (route === 'ortho-vh') {
    d = `M ${p1.x} ${p1.y} L ${p1.x} ${p2.y} L ${p2.x} ${p2.y}`;
    labelPoint = { x: (p1.x + p2.x) / 2, y: p2.y };
  } else if (route === 'curve-bottom') {
    const peakY = Math.max(p1.y, p2.y) + offset;
    const midX = (p1.x + p2.x) / 2;
    d = `M ${p1.x} ${p1.y} C ${p1.x} ${peakY}, ${p2.x} ${peakY}, ${p2.x} ${p2.y}`;
    labelPoint = { x: midX, y: Math.round(0.25 * p1.y + 0.5 * peakY + 0.25 * p2.y) };
  } else if (route === 'curve-top') {
    const peakY = Math.min(p1.y, p2.y) - offset;
    const midX = (p1.x + p2.x) / 2;
    d = `M ${p1.x} ${p1.y} C ${p1.x} ${peakY}, ${p2.x} ${peakY}, ${p2.x} ${p2.y}`;
    labelPoint = { x: midX, y: Math.round(0.25 * p1.y + 0.5 * peakY + 0.25 * p2.y) };
  } else {
    d = `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`;
    const isMostlyVertical = Math.abs(p2.y - p1.y) > Math.abs(p2.x - p1.x);
    labelPoint = isMostlyVertical
      ? { x: Math.round(p1.x + (p2.x - p1.x) * 0.68), y: Math.round(p1.y + (p2.y - p1.y) * 0.68) }
      : { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
  }

  return {
    d,
    labelPoint,
    labelWidth: edge.label ? estimateLabelWidth(edge.label) : 0,
    style,
    edge,
  };
}

export function validateDiagramSpec(spec: DiagramSpec): string[] {
  const errors: string[] = [];
  const nodeMap = new Map<string, DiagramNode>();

  for (const node of spec.nodes) {
    if (nodeMap.has(node.id)) {
      errors.push(`${spec.id}: duplicate node id ${node.id}`);
    }
    nodeMap.set(node.id, node);

    if (
      node.x < 0 ||
      node.y < 0 ||
      node.x + node.w > spec.width ||
      node.y + node.h > spec.height
    ) {
      errors.push(`${spec.id}: node ${node.id} out of canvas bounds`);
    }
  }

  for (let i = 0; i < spec.nodes.length; i++) {
    for (let j = i + 1; j < spec.nodes.length; j++) {
      const a = spec.nodes[i];
      const b = spec.nodes[j];
      const overlapX = a.x < b.x + b.w && a.x + a.w > b.x;
      const overlapY = a.y < b.y + b.h && a.y + a.h > b.y;
      if (overlapX && overlapY) {
        errors.push(`${spec.id}: nodes ${a.id} and ${b.id} overlap`);
      }
    }
  }

  for (const group of spec.groups ?? []) {
    if (
      group.x < 0 ||
      group.y < 0 ||
      group.x + group.w > spec.width ||
      group.y + group.h > spec.height
    ) {
      errors.push(`${spec.id}: group ${group.id} out of bounds`);
    }
  }

  for (const edge of spec.edges) {
    if (!nodeMap.has(edge.from)) {
      errors.push(`${spec.id}: edge missing source node ${edge.from}`);
    }
    if (!nodeMap.has(edge.to)) {
      errors.push(`${spec.id}: edge missing target node ${edge.to}`);
    }
  }

  return errors;
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderGroupSvg(group: DiagramGroup): string {
  const gStyle = GROUP_TONE_STYLES[group.tone ?? 'neutral'];
  return `<g>
    <rect x="${group.x}" y="${group.y}" width="${group.w}" height="${group.h}" rx="6" fill="${gStyle.fill}" stroke="${gStyle.stroke}" stroke-width="1" stroke-dasharray="4 3" />
    <text x="${group.x + 12}" y="${group.y + 18}" font-size="11" font-weight="600" fill="${gStyle.labelColor}">${escapeXml(group.label)}</text>
  </g>`;
}

function renderNodeSvg(node: DiagramNode): string {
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

  const subText = sublines
    .map(
      (line, idx) =>
        `<text x="${cx}" y="${startY + 15 + idx * 13}" text-anchor="middle" font-size="10.5" fill="${style.subColor}">${escapeXml(line)}</text>`
    )
    .join('');

  return `<g>
    <rect x="${node.x}" y="${node.y}" width="${node.w}" height="${node.h}" rx="6" fill="${style.fill}" stroke="${style.stroke}" stroke-width="1.4" />
    <text x="${cx}" y="${startY}" text-anchor="middle" font-size="12" font-weight="600" fill="${style.titleColor}">${escapeXml(node.title)}</text>
    ${subText}
  </g>`;
}

export function renderDiagramToSvgString(spec: DiagramSpec): string {
  const nodeMap = new Map(spec.nodes.map((node) => [node.id, node]));
  const markers = (Object.keys(NODE_TONE_STYLES) as DiagramTone[])
    .map((tone) => {
      const style = NODE_TONE_STYLES[tone];
      return `<marker id="${escapeXml(spec.id)}-${style.markerId}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="${style.edgeColor}" />
      </marker>`;
    })
    .join('');

  const groupsSvg = (spec.groups ?? []).map(renderGroupSvg).join('');
  const edges = spec.edges
    .map((edge) => computeEdgeGeometry(edge, nodeMap))
    .filter((item): item is ComputedEdgeGeometry => item !== null);

  const edgePathsSvg = edges
    .map(({ d, style, edge }) => {
      const dash = edge.dashed ? ' stroke-dasharray="4 3"' : '';
      return `<path d="${d}" fill="none" stroke="${style.edgeColor}" stroke-width="1.5"${dash} marker-end="url(#${escapeXml(spec.id)}-${style.markerId})" />`;
    })
    .join('');

  const edgeLabelsSvg = edges
    .filter((item) => Boolean(item.edge.label))
    .map(({ labelPoint, labelWidth, style, edge }) => {
      const lx = labelPoint.x - labelWidth / 2;
      const ly = labelPoint.y - 9;
      return `<g>
        <rect x="${lx}" y="${ly}" width="${labelWidth}" height="18" rx="3" fill="#FFFFFF" stroke="${style.edgeColor}" stroke-width="0.6" opacity="0.96" />
        <text x="${labelPoint.x}" y="${labelPoint.y + 3.5}" text-anchor="middle" font-size="10" font-weight="500" fill="${style.edgeColor}">${escapeXml(edge.label ?? '')}</text>
      </g>`;
    })
    .join('');

  const nodesSvg = spec.nodes.map(renderNodeSvg).join('');

  return `<figure class="diagram-figure">
    <div class="diagram-title">${escapeXml(spec.title)}</div>
    <svg viewBox="0 0 ${spec.width} ${spec.height}" role="img" aria-label="${escapeXml(spec.title)}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block;background:#FFFFFF;border:1px solid #E5DFD3;border-radius:6px;">
      <defs>${markers}</defs>
      ${groupsSvg}
      ${edgePathsSvg}
      ${nodesSvg}
      ${edgeLabelsSvg}
    </svg>
    <figcaption class="diagram-caption">${escapeXml(spec.caption)}</figcaption>
  </figure>`;
}
