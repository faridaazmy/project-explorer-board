/*import Konva from 'konva';

export function createCanvas(container: HTMLDivElement) {
  const stage = new Konva.Stage({
    container,
    width: window.innerWidth,
    height: window.innerHeight
  });

  const layer = new Konva.Layer();
  stage.add(layer);

  const centerX = stage.width() / 2;
  const centerY = stage.height() / 2;
  const radius = 80;
  
  const octagon = createOctagon(centerX, centerY, radius, layer);

  //const octagon = createOctagon(centerX, centerY, radius, layer)
  layer.draw();

  // so that when it is clicked, it divides into triangles
  octagon.on('click', () => {
    const vertices = getOctagonVertices(centerX, centerY, radius);
    octagon.destroy();

    createInnerTriangles(centerX, centerY, vertices, layer);
    createOuterTriangles(centerX, centerY, vertices, layer, radius);

    layer.draw();
  });

  return { stage, layer, octagon };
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

function createInnerTriangles(centerX: number, centerY: number, vertices: { x: number; y: number }[], layer: Konva.Layer) {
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
  }
}

function createOuterTriangles(centerX: number, centerY: number, vertices: { x: number; y: number }[], layer: Konva.Layer, radius: number) {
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
  }
}

function getOctagonVertices(centerX: number, centerY: number, radius: number) {
  const sides = 8;
  const vertices = [];

  for (let i = 0; i < sides; i++) {
    const angle = ((Math.PI * 2) / sides) * i - Math.PI / 2;

    vertices.push({
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle)
    });
  }

  return vertices;
}*/