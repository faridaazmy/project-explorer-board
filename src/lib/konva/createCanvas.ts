import Konva from 'konva';

export function createCanvas(container: HTMLDivElement) {
  const stage = new Konva.Stage({
    container,
    width: window.innerWidth,
    height: window.innerHeight
  });

  const layer = new Konva.Layer();
  stage.add(layer);

  createOctagonGroup(layer, {
    startX: 250,
    startY: 300,
    radius: 110,
    color: '#9ac33b',
    connections: [1, 0, 7],
    outerSides: [
      [0, 2, 3, 4, 5, 6, 7],   // octagon 1
      [1, 2, 3, 7],   // octagon 2
      [0, 1, 2, 6],   // octagon 3
      [0, 1, 5, 6, 7]   // octagon 4
    ]
  })

  createOctagonGroup(layer, {
    startX: 1100,
    startY: 220,
    radius: 110,
    color: '#ff7bac',
    connections: [],
    outerSides: [
      [0, 2, 3, 4, 5, 6, 7]
    ]
  })

  createOctagonGroup(layer, {
    startX: 1200,
    startY: 600,
    radius: 110,
    color: '#ffd428',
    connections: [],
    outerSides: [
      [3, 4, 5, 6, 7]
    ]
  })
  
  layer.draw();
  return { stage, layer };
}

function createOctagonGroup (
  layer: Konva.Layer, 
  config: {
    startX: number,
    startY: number,
    radius: number,
    color: string,
    connections: number[],
    outerSides: number[][]
  }
) {
  const { startX, startY, radius, color, connections, outerSides } = config;
  const apothem = radius * Math.cos(Math.PI / 8);   // distance from the center to the middle of a side (an edge)
  const sideAngle = (side: number) => (side + 0.5) * (2 * Math.PI / 8);

  const positions: { x: number, y: number }[] = [];
  let x = startX;
  let y = startY;
  positions.push({ x, y });

  for (const side of connections) {
    const angle = sideAngle(side);
    // moves from one octagon's center to the next one so that they share a side
    // they two octagons need to bring the apothem
    x += 2 * apothem * Math.cos(angle);
    y += 2 * apothem * Math.sin(angle);
    positions.push({ x, y });
  }

  let groupShapes: Konva.Shape[] = [];   // All the shapes in the screen so they can be destroyed by change of state

  // Closed state: Destroys everything in the opened state and creates the starting octagons and closed triangles
  const buildClosed = () => {
    groupShapes.forEach(s => s.destroy());
    groupShapes = [];

    const octagons = positions.map(pos => {
      const octagon = createOctagon(pos.x, pos.y, radius, color, layer);
      groupShapes.push(octagon);
      return octagon;
    });

    const closedTriangles = positions.flatMap((pos, i) => {
      const vertices = getOctagonVertices(pos.x, pos.y, radius);
      const triangles = createClosedTriangles(pos.x, pos.y, vertices, color, layer, radius, outerSides[i]);
      groupShapes.push(...triangles);   // ... unpacks the array so that it's correctly pushed 
      return triangles;
    });

    octagons.forEach(octagon => octagon.on('click', openAll));
    closedTriangles.forEach(triangles => triangles.on('click', openAll));

    layer.draw();
  };

  // Opened state: Destroys everything in the closed state and adds the inner and outer triangles
  const openAll = () => {
    groupShapes.forEach(s => s.destroy());
    groupShapes = [];

    positions.forEach((pos, i) => {
      const vertices = getOctagonVertices(pos.x, pos.y, radius);
      const inner = createInnerTriangles(pos.x, pos.y, vertices, color, layer);
      const outer = createOuterTriangles(pos.x, pos.y, vertices, color, layer, radius, outerSides[i]);
      groupShapes.push(...inner, ...outer);
    });

    const stage = layer.getStage();
    const onStageClick = (e: Konva.KonvaEventObject<MouseEvent>) => {
      if (e.target !== stage) return;   // target is whatever is clicked, if something other than white space is clicked, it does nothing
      
      const pointer = stage.getPointerPosition()!;
      
      // Check if click is near any octagon in this group
      const nearThisGroup = positions.some(pos => {
        const dist = Math.hypot(pointer.x - pos.x, pointer.y - pos.y);
        return dist < radius * 2.5;
      });

      if (nearThisGroup) {
        stage.off('click', onStageClick);
        buildClosed();
      }
    };
    stage.on('click', onStageClick);
    
    layer.draw();
  };

  buildClosed();   // Default is closed
}

function createOctagon (x: number, y: number, radius: number, color: string, layer: Konva.Layer) {
  const octagon = new Konva.RegularPolygon({
    x,
    y,
    sides: 8,
    radius,
    fill: color,
    stroke: 'black',
    strokeWidth: 2
  });

  layer.add(octagon);
  return octagon;
}

function createInnerTriangles (centerX: number, centerY: number, vertices: { x: number; y: number }[], color: string, layer: Konva.Layer) {
  const result: Konva.Line[] = [];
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
      fill: color,
      stroke: 'black',
      strokeWidth: 2
    });

    layer.add(triangle);
    result.push(triangle);
  }
  return result;
}

function createOuterTriangles (
  centerX: number,
  centerY: number,
  vertices: { x: number; y: number }[],
  color: string,
  layer: Konva.Layer,
  radius: number,
  sides: number[] = [0, 1, 2, 3, 4, 5, 6, 7]) {
  // triangle height is the same as inner geometry scale
  const height = radius;
  const result: Konva.Line[] = [];

  for (let i = 0; i < vertices.length; i++) {
    if (!sides.includes(i)) continue;  // skip sides not in the list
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
      fill: color,
      stroke: 'black',
      strokeWidth: 2
    });

    layer.add(triangle);
    result.push(triangle);
  }
  return result;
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

// Using practically the same createOuterTriangles() because i need the same triangles but outside
function createClosedTriangles (
  centerX: number,
  centerY: number,
  vertices: { x: number; y: number }[],
  color: string,
  layer: Konva.Layer,
  radius: number,
  sides: number[] = [0, 1, 2, 3, 4, 5, 6, 7]){

  const result: Konva.Line[] = [];
  const height = radius * 0.7;

  for (let i = 0; i < vertices.length; i++) {
    if (!sides.includes(i)) continue;
    const current = vertices[i];
    const next = vertices[(i + 1) % vertices.length];

    const mx = (current.x + next.x) / 2;
    const my = (current.y + next.y) / 2;
    const dx = mx - centerX;
    const dy = my - centerY;
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;

    // Subtract instead of sum so that they're outward
    const tip = {
      x: mx - ux * height,
      y: my - uy * height
    };

    const triangle = new Konva.Line({
      points: [
        current.x, current.y,
        next.x, next.y,
        tip.x, tip.y
      ],
      closed: true,
      fill: shadeColor(color, -20),
      stroke: 'black',
      strokeWidth: 2,
      shadowColor: 'black',
      shadowBlur: 3,
      shadowOffset: { x: 4, y: 3 },
      shadowOpacity: 0.5,
    });

    layer.add(triangle);
    triangle.cache();   // makes the website less laggy because the shadow makes it slower
    result.push(triangle);
  }
  return result;
}

function shadeColor(color: string, percent: number) {
  const num = parseInt(color.replace('#', ''), 16);   // 16 because the number is in hexadecimal
  const r = Math.min(255, Math.max(0, (num >> 16) + percent));   // right shift so we get only the first 8 bits (R)
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + percent));   // shifts right by 8 bits and removes the red bits
  const b = Math.min(255, Math.max(0, (num & 0xff) + percent));   // removes the red and green bits
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
}