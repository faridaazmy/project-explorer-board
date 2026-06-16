import type { Project } from '$lib/data/projects';
import Konva from 'konva';
import { createPopup, type PopupData } from './popup';
import type { BadgeType } from './badge';

export function createCanvas(container: HTMLDivElement, projects: Project[], data: PopupData) {
  const stage = new Konva.Stage({
    container,
    width: window.innerWidth,
    height: window.innerHeight
  });

  const layer = new Konva.Layer();
  stage.add(layer);

  //spliting projects by project type 
  const fundedProjects = projects.filter(project => project.project_type === 'funded');
  const individualProjects = projects.filter(project => project.project_type === 'individual');
  const phdProjects = projects.filter(project => project.project_type === 'phd');

  createOctagonGroup(layer, {
    startX: 1100,
    startY: 220,
    radius: 110,
    color: '#ff7bac',
    projects: fundedProjects,
    connections: [],
    outerSides: [
      [0, 2, 3, 4, 5, 6, 7]
    ]
  }, data)





  createOctagonGroup(layer, {
    startX: 250,
    startY: 300,
    radius: 110,
    color: '#9ac33b',
    projects: individualProjects,
    connections: [1, 0, 7],
    outerSides: [
      [0, 2, 3, 4, 5, 6, 7],   // octagon 1
      [1, 2, 3, 7],   // octagon 2
      [0, 1, 2, 6],   // octagon 3
      [0, 1, 5, 6, 7]   // octagon 4
    ]
  }, data)



  createOctagonGroup(layer, {
    startX: 1200,
    startY: 600,
    radius: 110,
    color: '#ffd428',
    projects: phdProjects,
    connections: [],
    outerSides: [
      [3, 4, 5, 6, 7]
    ]
  }, data)

  layer.draw();
  return { stage, layer };
}

function createOctagonGroup(
  layer: Konva.Layer,
  config: {
    startX: number,
    startY: number,
    radius: number,
    color: string,
    projects: Project[],
    connections: number[],
    outerSides: number[][]
  },
  data: PopupData
) {
  const { startX, startY, radius, color, projects, connections, outerSides } = config;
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

  const octagons = positions.map(pos => createOctagon(pos.x, pos.y, radius, color, layer));

  octagons.forEach(octagon => {
    octagon.on('click', () => {
      octagons.forEach((oct, i) => {
        const pos = positions[i];
        const vertices = getOctagonVertices(pos.x, pos.y, radius);
        oct.destroy();

        const innerProjects = projects.slice(i * 16, i * 16 + 8);
        const outerProjects = projects.slice(i * 16 + 8, i * 16 + 16);

        createInnerTriangles(pos.x, pos.y, vertices, color, layer, innerProjects, data);
        createOuterTriangles(pos.x, pos.y, vertices, color, layer, radius, outerSides[i], outerProjects, data);
      });
      layer.draw();
    });
  });
}

function createOctagon(x: number, y: number, radius: number, color: string, layer: Konva.Layer) {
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

function createInnerTriangles(centerX: number, centerY: number, vertices: { x: number; y: number }[], color: string, layer: Konva.Layer, projects: Project[], data: PopupData) {
  for (let i = 0; i < vertices.length; i++) {
    const project = projects[i];
    const current = vertices[i];
    const next = vertices[(i + 1) % vertices.length];

    //calculates each triangle's center and rotation angle. 
    const triangleCenterX = (centerX + current.x + next.x) / 3;
    const triangleCenterY = (centerY + current.y + next.y) / 3;
    const angle = Math.atan2(triangleCenterY - centerY, triangleCenterX - centerX);
    let textRotation = (angle * 180) / Math.PI;

    if (textRotation > 90 || textRotation < -90) {
      textRotation += 180;
    }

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
    triangle.on('click', (e) => {
      console.log("CLICK TRIANGLE");
      const stage = e.target.getStage();
      const pointer = stage?.getPointerPosition();
      console.log(pointer);


      if (!pointer) return;


      createPopup(pointer.x, pointer.y, layer, {
        title: project?.title ?? "Kein Titel",
        description: project?.involved_members ?? "Keine Mitglieder",
        imageUrl: project?.teaser_image ?? "",
        badgeType: project?.project_type as BadgeType ?? "individual",
        profile: project?.involved_members ?? "Keine Mitglieder"
      });
    });

  }
}

function createOuterTriangles(
  centerX: number,
  centerY: number,
  vertices: { x: number; y: number }[],
  color: string,
  layer: Konva.Layer,
  radius: number,
  sides: number[] = [0, 1, 2, 3, 4, 5, 6, 7],
  projects: Project[] = [],
  data: PopupData) {
  // triangle height is the same as inner geometry scale
  const height = radius;

  for (let i = 0; i < vertices.length; i++) {
    if (!sides.includes(i)) continue;  // skip sides not in the list
    let projectIndex = 0;
    const project = projects[projectIndex];
    projectIndex++;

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

    const triangleCenterX = (current.x + next.x + tip.x) / 3;
    const triangleCenterY = (current.y + next.y + tip.y) / 3;
    const angle = Math.atan2(tip.y - centerY, tip.x - centerX);
    let textRotation = (angle * 180) / Math.PI;

    if (textRotation > 90 || textRotation < -90) {
      textRotation += 180;
    }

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

    triangle.on('click', (e) => {
      const stage = e.target.getStage();
      const pointer = stage?.getPointerPosition();

      console.log(pointer);
      console.log(data);

      if (!pointer) return;

      createPopup(pointer.x, pointer.y, layer, {
        title: project?.title ?? "Kein Titel",
        description: project?.involved_members ?? "Keine Mitglieder",
        imageUrl: project?.teaser_image ?? "",
        badgeType: project?.project_type as BadgeType ?? "individual",
        profile: project?.involved_members ?? "Keine Mitglieder"
      });
    });

    if (project) {
      const label = new Konva.Text({
        x: triangleCenterX,
        y: triangleCenterY,
        rotation: textRotation,
        offsetX: 35,
        offsetY: 5,
        text: project.title,
        fontSize: 10,
        width: 70,
        align: 'center',
        fill: 'black',
        listening: false
      });
      layer.add(label);
    }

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
