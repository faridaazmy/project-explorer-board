import Konva from 'konva';
import { createPopup, type PopupData } from './popup';

export function createCanvas(container: HTMLDivElement, data: PopupData) {
  const stage = new Konva.Stage({
    container,
    width: window.innerWidth,
    height: window.innerHeight
  });

  const layer = new Konva.Layer();
  stage.add(layer);

  const radius = 80;
  const apothem = radius * Math.cos(Math.PI / 8);   // distance from the center to the middle of a side (an edge)
  const sideAngle = (side: number) => (side + 0.5) * (2 * Math.PI / 8);

  // Define which side connects each pair
  const connections = [1, 0, 7];

  const positions: { x: number, y: number }[] = [];
  let x = stage.width() / 2;
  let y = stage.height() / 2;
  positions.push({ x, y });

  for (const side of connections) {
    const angle = sideAngle(side);
    x += 2 * apothem * Math.cos(angle);
    y += 2 * apothem * Math.sin(angle);
    positions.push({ x, y });
  }

  for (const pos of positions) {
    const octagon = createOctagon(pos.x, pos.y, radius, layer);
    octagon.on('click', () => {
      const vertices = getOctagonVertices(pos.x, pos.y, radius);

      octagon.destroy();
      layer.draw();
      createInnerTriangles(pos.x, pos.y, vertices, layer, data);
      createOuterTriangles(pos.x, pos.y, vertices, layer, radius, data);
      layer.draw();
    });
  }

  layer.draw();
  return { stage, layer };
}

function createOctagon(x: number, y: number, radius: number, layer: Konva.Layer) {
  const octagon = new Konva.RegularPolygon({
    x,
    y,
    sides: 8,
    radius,
    fill: '#9ac33b',
    stroke: 'black',
    strokeWidth: 2
  });

  layer.add(octagon);
  return octagon;
}

function createInnerTriangles(centerX: number, centerY: number, vertices: { x: number; y: number }[], layer: Konva.Layer, data: PopupData) {
  for (let i = 0; i < vertices.length; i++) {
    const current = vertices[i];
    const next = vertices[(i + 1) % vertices.length];


    const triangle = new Konva.Line({
      points: [
        centerX, centerY,
        current.x, current.y,
        next.x, next.y
      ],
      closed: true,
      fill: '#9ac33b',
      stroke: 'black',
      strokeWidth: 2
    });

    layer.add(triangle);
    triangle.on('click', (e) => {
      console.log("CLICK TRIANGLE");
      const stage = e.target.getStage();
      const pointer = stage?.getPointerPosition();
      console.log(pointer);


      if (!pointer) return;


      createPopup(pointer.x, pointer.y, layer, data);
    });

  }
}

function createOuterTriangles(centerX: number, centerY: number, vertices: { x: number; y: number }[], layer: Konva.Layer, radius: number, data: PopupData) {
  // triangle height is the same as inner geometry scale
  const height = radius;

  for (let i = 0; i < vertices.length; i++) {
    const current = vertices[i];
    const next = vertices[(i + 1) % vertices.length];    // needs modulo because the last one connects to the first 

    // midpoint of edge
    const mx = (current.x + next.x) / 2;
    const my = (current.y + next.y) / 2;

    // how much i move to go from the vertex to the middle
    const dx = mx - centerX;
    const dy = my - centerY;

    // actual distance without length of dx and dy
    const len = Math.hypot(dx, dy);  // square root of dx^2 + dy^2

    const ux = dx / len;
    const uy = dy / len;

    const tip = {
      x: mx + ux * height,
      y: my + uy * height
    };

    const triangle = new Konva.Line({
      points: [
        current.x, current.y,
        next.x, next.y,
        tip.x, tip.y
      ],
      closed: true,
      fill: '#9ac33b',
      stroke: 'black',
      strokeWidth: 2
    });

    layer.add(triangle);
    triangle.on('click', (e) => {
      const stage = e.target.getStage();
      const pointer = stage?.getPointerPosition();

      console.log(pointer);
      console.log(data);

      if (!pointer) return;

      createPopup(pointer.x, pointer.y, layer, data);
    });
  }
}

function getOctagonVertices(centerX: number, centerY: number, radius: number) {
  const sides = 8;
  const vertices = [];

  for (let i = 0; i < sides; i++) {
    const angle = ((Math.PI * 2) / sides) * i;    // with 8 sides it's 45 degrees each slice

    // Polar to cartesian coordinates 
    vertices.push({
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle)
    });
  }

  return vertices;
}