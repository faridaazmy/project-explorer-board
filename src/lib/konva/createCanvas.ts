import type { Project } from '$lib/data/projects';
import Konva from 'konva';

const imageCache = new Map<string, HTMLImageElement>();

export function createCanvas(container: HTMLDivElement, projects: Project[]) {
  const stage = new Konva.Stage({
    container,
    width: window.innerWidth ,
    height: window.innerHeight 
  });

  const layer = new Konva.Layer();
  stage.add(layer);
  
  //spliting projects by project type 
  const fundedProjects = projects.filter(project => project.project_type === 'funded');
  const individualProjects = projects.filter(project => project.project_type === 'individual');
  const phdProjects = projects.filter(project => project.project_type === 'phd'); 
  preloadProjectImages(projects);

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
  })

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
  })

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
    projects: Project[],
    connections: number[],
    outerSides: number[][]
  }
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
          
          createInnerTriangles(pos.x, pos.y, vertices, color, layer, innerProjects);
          createOuterTriangles(pos.x, pos.y, vertices, color, layer, radius, outerSides[i], outerProjects);
        });
        layer.draw();
      });
    });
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

function createInnerTriangles (centerX: number, centerY: number, vertices: { x: number; y: number }[], color: string, layer: Konva.Layer, projects: Project[]) {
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
   
    const trianglePoints = [centerX, centerY,current.x, current.y,next.x, next.y];
    const triangle = new Konva.Line({
      points: trianglePoints,
      closed: true,
      fill: color,
      stroke: 'black',
      strokeWidth: 2
    });

    layer.add(triangle);

    /** if(project) {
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
    }**/
    
    if(project) {
      addImageToTriangle(layer, project, trianglePoints);
    }
  }
}

function createOuterTriangles (
  centerX: number,
  centerY: number,
  vertices: { x: number; y: number }[],
  color: string,
  layer: Konva.Layer,
  radius: number,
  sides: number[] = [0, 1, 2, 3, 4, 5, 6, 7],
  projects: Project[] = []) {
  // triangle height is the same as inner geometry scale
  const height = radius;

  let projectIndex = 0;
  for (let i = 0; i < vertices.length; i++) {
    if (!sides.includes(i)) continue;  // skip sides not in the list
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
    
    const trianglePoints = [current.x, current.y, next.x, next.y, tip.x, tip.y];
    const triangle = new Konva.Line({
      points: trianglePoints,
      closed: true,
      fill: color,
      stroke: 'black',
      strokeWidth: 2
    });

    layer.add(triangle);

    if(project) {
      addImageToTriangle(layer, project, trianglePoints);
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

function loadImage(src: string): Promise<HTMLImageElement> {
  const cachedImage = imageCache.get(src);

  if (cachedImage) {
    return Promise.resolve(cachedImage);
  }

  return new Promise((resolve, reject) => {
    const image = new Image();
  
    image.onload = () => {
      imageCache.set(src, image);
      resolve(image);
    };

    image.onerror = reject;
    image.src = src;
  });
}

function crop(image: HTMLImageElement, targetWidth: number, targetHeight: number, focusX = 0.5, focusY = 0.5) {
    const imageRatio = image.width / image.height;
    const targetRatio = targetWidth / targetHeight;

    let cropWidth = image.width;
    let cropHeight = image.height;

    if (imageRatio > targetRatio) {
        cropWidth = image.height * targetRatio;
    } else {
        cropHeight = image.width / targetRatio;
    } 

    const cropX = (image.width - cropWidth) *focusX;
    const cropY = (image.height - cropHeight) * focusY;

    return{
      x: cropX,
      y: cropY,
      width: cropWidth,
      height: cropHeight
    };
}

async function addImageToTriangle(layer: Konva.Layer, project: Project, points: number[]){
    const image = await loadImage(project.teaser_image);

    const xs = [points[0], points[2], points[4]];
    const ys = [points[1], points[3], points[5]];

    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const width = maxX - minX;
    const height = maxY - minY;

    const group = new Konva.Group({
        clipFunc: (ctx) => {
            ctx.beginPath();
            ctx.moveTo(points[0], points[1]);
            ctx.lineTo(points[2], points[3]);
            ctx.lineTo(points[4], points[5]);
            ctx.closePath();
        }
    });

    const croppedImage = crop(image, width, height, 0.5, 0);
    
    const konvaImage = new Konva.Image({
        image,
        x: minX,
        y: minY,
        width,
        height, 
        crop: croppedImage
    });

    group.add(konvaImage);
    layer.add(group);

    const outline = new Konva.Line({
        points,
        closed: true,
        stroke: 'black',
        strokeWidth: 2,
        listening: false
      });
    layer.add(outline);

    layer.batchDraw();
}

function preloadProjectImages(projects: Project[]) {
    projects.forEach(project => {
      if (project.teaser_image) {
        loadImage(project.teaser_image).catch(() => {
          console.warn(`Failed to load image for project ${project.title}`);
        }); 
      }
    });
}