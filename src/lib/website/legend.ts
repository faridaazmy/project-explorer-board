import type { Project } from '../data/projects';
import Konva from 'konva';
import { getOctagonVertices } from './createCanvas';

const topicStyles = {
  AR: { label: 'AR', fill: "#46adf5", stroke: '#463ef5' },
  VR: { label: 'VR', fill: "#d27fff", stroke: '#60007f' },
  PHYS_COMP: { label: 'Physical Computing', fill: "#22b573", stroke: '#006a50' },
  AI: { label: 'AI', fill: "#ff9e28", stroke: '#b77500' },
  Other: { label: 'Other', fill: "#ff534f", stroke: '#aa0004' },
}

type TopicKey = keyof typeof topicStyles;

export type LegendItem = {
  topic: TopicKey;
  octagonIndex: number;
  side: number;
  edge?: 'A' | 'B';
  position?: number;
  gap?: number;
}

function getProjectTopicKeys(project: Project): TopicKey[] {
  const technologies = project.gen_technologies?.split(',') ?? [];

  const topics: TopicKey[] = [];

  if (technologies.includes('AR')) topics.push('AR');
  if (technologies.includes('VR')) topics.push('VR');
  if (technologies.includes('PHYS_COMP')) topics.push('PHYS_COMP');
  if (technologies.includes('AI')) topics.push('AI');

  return topics.length > 0 ? topics : ['Other'];   // If no topics are found, return 'Other'
}

export function createTopicCornerTriangles(container: Konva.Container, points: number[], project: Project): Konva.Node[] {
  const topics = getProjectTopicKeys(project).slice(0, 3);
  const result: Konva.Node[] = [];

  const corners = [
    { x: points[0], y: points[1] },   // Corner 1
    { x: points[2], y: points[3] },   // Corner 2
    { x: points[4], y: points[5] }    // Corner 3
  ];

  const size = 65;

  topics.forEach((topic, index) => {
    const corner = corners[index];
    const style = topicStyles[topic];

    const otherCornerA = corners[(index + 1) % 3];
    const otherCornerB = corners[(index + 2) % 3];

    const distanceToA = Math.hypot(otherCornerA.x - corner.x, otherCornerA.y - corner.y);
    const distanceToB = Math.hypot(otherCornerB.x - corner.x, otherCornerB.y - corner.y);

    const pointA = {
      x: corner.x + (otherCornerA.x - corner.x) * (size / distanceToA),
      y: corner.y + (otherCornerA.y - corner.y) * (size / distanceToA)
    };

    const pointB = {
      x: corner.x + (otherCornerB.x - corner.x) * (size / distanceToB),
      y: corner.y + (otherCornerB.y - corner.y) * (size / distanceToB)
    };

    const marker = new Konva.Line({
      points: [corner.x, corner.y, pointA.x, pointA.y, pointB.x, pointB.y],
      closed: true,
      fill: style.fill,
      stroke: style.stroke,
      strokeWidth: 1.5,
      opacity: 0.75,
      listening: false
    });

    container.add(marker);
    result.push(marker);

  });

  return result;
}

export function createTopicLegend(container: Konva.Container, positions: {x: number, y: number} [], outerSides: number[][], radius: number, items: LegendItem[]): Konva.Node[] {
  const result: Konva.Node[] = [];
  
  items.forEach(({ topic, octagonIndex, side, edge = 'A', position = 0.3, gap = 40}) => {
    const pos = positions[octagonIndex];
    if (!pos) return;
    if(!outerSides[octagonIndex].includes(side)) return;

    const vertices = getOctagonVertices(pos.x, pos.y, radius);
    const current = vertices[side];
    const next = vertices[(side + 1) % vertices.length];

    const mx = (current.x + next.x) / 2;
    const my = (current.y + next.y) / 2;

    const dx = mx - pos.x;
    const dy = my - pos.y;
    const len = Math.hypot(dx, dy);

    const ux = dx / len;
    const uy = dy / len;

    const tip = {
      x: mx + ux * radius,
      y: my + uy * radius
    };

    const edgeStart = edge === 'A' ? current : next;
    const edgeEnd = tip;

    //Point along that edge where legend is placed (position=0 is the edge vertex, position=1 is the tip)
    const px = edgeStart.x + (edgeEnd.x - edgeStart.x) * position;
    const py = edgeStart.y + (edgeEnd.y - edgeStart.y) * position;

    //Direction of the edge, for rotating the label 
    let edgeDx = edgeEnd.x - edgeStart.x;
    let edgeDy = edgeEnd.y - edgeStart.y;
    const edgeLen = Math.hypot(edgeDx, edgeDy);
    edgeDx /= edgeLen;
    edgeDy /= edgeLen;

    // Perpendicular direction to the edge, for placing the label outside the triangle
    let perpX = -edgeDy;
    let perpY = edgeDx;
    const outX = px - pos.x;
    const outY = py - pos.y;
    if (perpX * outX + perpY * outY < 0) {
      perpX = -perpX;
      perpY = -perpY;
    }

    const legendX = px + perpX * gap;   
    const legendY = py + perpY * gap;  

    let angleDeg = (Math.atan2(edgeDy, edgeDx) * 180 / Math.PI);   
    if (angleDeg > 90 || angleDeg < -90) angleDeg += 180;
    
    const style = topicStyles[topic];
    
    //Legend circle and text 
    const circle = new Konva.Circle({
      x: legendX,
      y: legendY,
      radius: 13,
      fill: style.fill,
      stroke: style.stroke,
      strokeWidth: 2,
    });

    const text = new Konva.Text({
      x: legendX ,
      y: legendY ,
      text: style.label,
      fontSize: 30,
      fontFamily: 'Arial, sans-serif',
      rotation: angleDeg,
      offsetX: -20,
      offsetY: 15,
      fill: 'black',
      listening: false
    });

    container.add(circle,text);
    result.push(circle, text);
  });

  return result;
}