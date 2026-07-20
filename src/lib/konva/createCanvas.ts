import photo from '$lib/assets/iml.png';
import { downloadEventLogAsCSV, logProjectClick } from '$lib/data/eventLog';
import type { Project } from '$lib/data/projects';
import Konva from 'konva';
import type { BadgeType } from './badge';
import { normalizeType } from './badge_2';
import { attachAutoIdle } from './canvasAutoIdle';
import { closeInfoPanel, createInfoButton } from './Inf';
import { closeAllPopups, createPopup } from './popup';

const imageCache = new Map<string, HTMLImageElement>();
const thumbnailCache = new Map<string, HTMLCanvasElement>();

const multiTouchAction = new WeakMap<Konva.Node, () => void>();
function addMultiTouchAction(node: Konva.Node, action: () => void) {
  multiTouchAction.set(node, action);
  node.on('click tap', action);
}

export function createCanvas(container: HTMLDivElement, projects: Project[]) {
  const stage = new Konva.Stage({
    container,
    width: window.innerWidth,
    height: window.innerHeight
  });

  const layer = new Konva.Layer();
  stage.add(layer);

  const uiLayer = new Konva.Layer();
  stage.add(uiLayer);

  Promise.all([
    document.fonts.load('700 80px Signika'),
    document.fonts.load('300 50px Signika'),
  ]).then(() => {
    const title = new Konva.Text({
      x: 25,
      y: 15,
      width: stage.width(),
      text: 'Research Projects',
      fontSize: 80,
      letterSpacing: 10,
      fontFamily: 'Arial, sans-serif',
      fontStyle: '700',
      fill: '#446090',
      align: 'center',
      shadowColor: '#446090',
      shadowBlur: 10,
      shadowOffset: { x: 5, y: 5 },
      shadowOpacity: 0.5,

    });

    const subtitle = new Konva.Text({
      x: 25,
      y: 100,
      width: stage.width(),
      text: 'Explore the research projects of the Interactive Media Lab Dresden',
      fontSize: 50,
      fontFamily: 'Arial, sans-serif',
      fontWeight: '300',
      fill: '#446090',
      align: 'center'
    });

    uiLayer.add(title);
    uiLayer.add(subtitle);
  });

  loadImage(photo).then((imageObj) => {
      const scale = 0.3;
      const konvaImage = new Konva.Image({
        x: 20,
        y:20, 
        image: imageObj,
        width: imageObj.width * scale,
        height: imageObj.height * scale,
        listening: false,   
      });

      uiLayer.add(konvaImage);
      uiLayer.batchDraw();
  });

  createInfoButton(uiLayer, stage, {
    x: stage.width() - 70,
    y: 70
  });

  // Spliting projects by project type 
  const fundedProjects = projects.filter(project => project.project_type === 'funded');
  const individualProjects = projects.filter(project => project.project_type === 'individual');
  const phdProjects = projects.filter(project => project.project_type === 'phd');
  preloadProjectImages(projects);

  let state: 'idle' | 'separated' = 'idle';
  let autoIdle: ReturnType<typeof attachAutoIdle>;

  // Same logic as in createGroup() so that octagons groups share sides
  const radius = 240;
  const apothem = radius * Math.cos(Math.PI / 8);
  const sideAngle = (side: number) => (side + 0.5) * (2 * Math.PI / 8);

  // Start of green in the idle mode (not the same as separated)
  const greenStart = { x: 1100, y: 700 }
  const greenConnections = [1, 0, 7];

  // Green's last octagon position
  const greenEnd = greenConnections.reduce(
    (pos, side) => ({
      x: pos.x + 2 * apothem * Math.cos(sideAngle(side)),
      y: pos.y + 2 * apothem * Math.sin(sideAngle(side))
    }),
    greenStart
  );

  const pinkStart = {
    x: greenEnd.x + 2 * apothem * Math.cos(sideAngle(6)),   // Green and pink connected on side 6
    y: greenEnd.y + 2 * apothem * Math.sin(sideAngle(6))
  };

  const yellowStart = {
    x: pinkStart.x + 2 * apothem * Math.cos(sideAngle(0)),   // Pink and yellow connected on side 0
    y: pinkStart.y + 2 * apothem * Math.sin(sideAngle(0))
  };

  const separatedPositions = {
    green: { x: 600, y: 630 },
    pink: { x: 2600, y: 670 },
    yellow: { x:3200, y: 1500 }
  };

  const greenKonvaGroup = new Konva.Group();
  const pinkKonvaGroup = new Konva.Group();
  const yellowKonvaGroup = new Konva.Group();
  layer.add(greenKonvaGroup, pinkKonvaGroup, yellowKonvaGroup);

  const waveAnimation = new Konva.Animation((frame) => {
    const time = frame.time / 1000;
    const amplitude = 8;
    const speed = 1.5;

    groups.forEach(({ konvaGroup, idleStart, separatedPos, getIsOpen }, i) => {
      if (getIsOpen()) return;

      if (state === 'idle') {
        const wave = Math.sin(time * speed) * amplitude;
        konvaGroup.y(wave);
      } else {
        const phase = i * (Math.PI / 2);
        const wave = Math.sin(time * speed + phase) * amplitude;   // Adding the phase so that they're not all at the same point
        konvaGroup.y(separatedPos.y - idleStart.y + wave);
      }
    });
  }, layer);

  waveAnimation.start();

  const { buildClosed: closeGreen, getIsOpen: greenIsOpen } = createOctagonGroup(greenKonvaGroup, layer, uiLayer, {
    startX: greenStart.x,
    startY: greenStart.y,
    radius: 240,
    color: '#9ac33b',
    projects: individualProjects,
    connections: [1, 0, 7],
    outerSides: [
      [0, 2, 3, 4, 5, 6, 7],   // Octagon 1
      [1, 2, 3, 7],   // Octagon 2
      [0, 1, 2, 6],   // Octagon 3
      [0, 1, 5, 6, 7]   // Octagon 4
    ],
    glowSides: [
      [],
      [4, 6],
      [3, 5],
      [2, 4]
    ],
    labelText: 'INDIVIDUAL',
    angleOffset: (2 * Math.PI) / 3,
    flipArc: true, 
    legendItems: [
      { topic: 'AR', octagonIndex: 0, side: 7 },
      { topic: 'VR', octagonIndex: 1, side: 3, position: 0.6 },
      { topic: 'PHYS_COMP', octagonIndex: 2, side: 0, edge: 'B', position: 0.15 , gap: 35 },
      { topic: 'AI', octagonIndex: 3, side: 0 },
      { topic: 'Other', octagonIndex: 3, side: 7 }
    ],
  }, () => state);

  const { buildClosed: closePink, getIsOpen: pinkIsOpen } = createOctagonGroup(pinkKonvaGroup, layer, uiLayer, {
    startX: pinkStart.x,
    startY: pinkStart.y,
    radius: 240,
    color: '#ff7bac',
    projects: fundedProjects,
    connections: [],
    outerSides: [
      [0, 2, 3, 4, 5, 6, 7]
    ],
    glowSides: [
      [1]
    ],
    labelText: 'FUNDED',
    angleOffset: (3 * Math.PI) / 2,
    flipArc: false,
    legendItems: [
      { topic: 'AR', octagonIndex: 0, side: 6 },
      { topic: 'VR', octagonIndex: 0, side: 3, edge: 'B', position: 0.6 },
      { topic: 'PHYS_COMP', octagonIndex: 0, side: 7, edge: 'A', position: 0.15, gap: 40},
      { topic: 'AI', octagonIndex: 0, side: 4, edge: 'B', position: 0.6 },
      { topic: 'Other', octagonIndex: 0, side: 3, position: 0.6}
    ],
  }, () => state);

  const { buildClosed: closeYellow, getIsOpen: yellowIsOpen } = createOctagonGroup(yellowKonvaGroup, layer, uiLayer, {
    startX: yellowStart.x,
    startY: yellowStart.y,
    radius: 240,
    color: '#ffd428',
    projects: phdProjects,
    connections: [],
    outerSides: [
      [3, 4, 5, 6, 7]
    ],
    glowSides: [
      [0, 1, 2]
    ],
    labelText: 'PHD',
    angleOffset: 5,
    flipArc: false,
    legendItems: [
      { topic: 'AR', octagonIndex: 0, side: 6 },
      { topic: 'VR', octagonIndex: 0, side: 4, position: 0.5 },
      { topic: 'PHYS_COMP', octagonIndex: 0, side: 7, edge: 'A', position: 0.15, gap: 40},
      { topic: 'AI', octagonIndex: 0,  side: 4, edge: 'B', position: 0.6 },
      { topic: 'Other', octagonIndex: 0, side: 3, position: 0.7 }
    ],
  }, () => state);

  const groups = [
    { konvaGroup: greenKonvaGroup, idleStart: greenStart, separatedPos: separatedPositions.green, getIsOpen: greenIsOpen },
    { konvaGroup: pinkKonvaGroup, idleStart: pinkStart, separatedPos: separatedPositions.pink, getIsOpen: pinkIsOpen },
    { konvaGroup: yellowKonvaGroup, idleStart: yellowStart, separatedPos: separatedPositions.yellow, getIsOpen: yellowIsOpen }
  ]

  // Animates the groups from the idle mode to the separated mode
  const separate = () => {
    if (state !== 'idle') return;
    state = 'separated';
    waveAnimation.stop();

    autoIdle?.resetIdleTimer();

    groups.forEach(({ konvaGroup, idleStart, separatedPos }) => {
      new Konva.Tween({
        node: konvaGroup,
        duration: 0.6,
        x: separatedPos.x - idleStart.x,
        y: separatedPos.y - idleStart.y,
        onFinish: () => {
          layer.batchDraw();
          waveAnimation.start();
        }
      }).play();
    });
  };

  // Clicking the idle mode it separates
  stage.on('click tap', () => {
    if (state === 'idle') separate();
  });

  // Animates the groups from anywhere to the idle mode
  const returnToIdle = () => {
    if (state !== 'separated') return;
    state = 'idle';

    waveAnimation.stop();
    autoIdle?.clearTimers();
    autoIdle?.removeOverlay();

    closeAllPopups(layer);
    closeGreen();
    closePink();
    closeYellow();
    closeInfoPanel(layer);

    setTimeout(() => {
      groups.forEach(({ konvaGroup }) => {
        new Konva.Tween({
          node: konvaGroup,
          duration: 0.6,
          x: 0,
          y: 0,
          onFinish: () => {
            layer.batchDraw();
            waveAnimation.start();
          }
        }).play();
      });
    }, 300);   // Waits before animating them back to start
  };

  // Gesture with 3 fingers --> Idle Mode
  let previousTouchCount = 0;
  container.addEventListener('touchstart', (e) => {
    if (e.touches.length > previousTouchCount) {
      previousTouchCount = e.touches.length
    }

    const rect = stage.container().getBoundingClientRect();

    for (const touch of Array.from(e.changedTouches)) {
      const target = stage.getIntersection({
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top
      });

      const action = target ? multiTouchAction.get(target) : undefined;
      action?.();
    }

    e.preventDefault();
  }, { passive: false });

  container.addEventListener('touchmove', (e) => {
    e.preventDefault();
  }, { passive: false });

  container.addEventListener('touchend', (e) => {
    if (previousTouchCount === 3) {
      returnToIdle();
    }
    if (e.touches.length === 0) previousTouchCount = 0;
  }, { passive: false });

  // Just so i can see if the function works
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') returnToIdle();
    if (e.shiftKey && !e.repeat) downloadEventLogAsCSV();
  });

  autoIdle = attachAutoIdle(stage, uiLayer,() => state, returnToIdle);

  layer.batchDraw();
  return { stage, layer };
}

function createOctagonGroup(
  konvaGroup: Konva.Group,
  layer: Konva.Layer,
  uiLayer: Konva.Layer,
  config: {
    startX: number,
    startY: number,
    radius: number,
    color: string,
    projects: Project[],
    connections: number[],
    outerSides: number[][],
    glowSides: number[][],
    labelText: string,
    angleOffset: number,
    flipArc: boolean,
    legendItems: LegendItem[],
  },
  getState: () => 'idle' | 'separated',
): { buildClosed: () => void, getIsOpen: () => boolean } {
  const { startX, startY, radius, color, projects, connections, outerSides, glowSides, labelText, angleOffset, flipArc, legendItems } = config;
  const apothem = radius * Math.cos(Math.PI / 8);   // Distance from the center to the middle of a side (an edge)
  const sideAngle = (side: number) => (side + 0.5) * (2 * Math.PI / 8);

  const positions: { x: number, y: number }[] = [];
  let x = startX;
  let y = startY;
  positions.push({ x, y });

  for (const side of connections) {
    const angle = sideAngle(side);
    // Moves from one octagon's center to the next one so that they share a side
    // The two octagons need to bring the apothem
    x += 2 * apothem * Math.cos(angle);
    y += 2 * apothem * Math.sin(angle);
    positions.push({ x, y });
  }

  let groupShapes: Konva.Node[] = [];   // All the shapes in the screen so they can be destroyed by change of state
  let isOpen = false;

  // Label for the funding groups
  const buildLabel = (isOpen: boolean) => {
    const octagonCenterX = positions.reduce((sum, p) => sum + p.x, 0) / positions.length;

    const baseOffset = labelText === 'INDIVIDUAL' ? 250 : -20;
    const openExtra = -250;
    const offset = baseOffset + (isOpen ? (labelText === 'INDIVIDUAL' ? openExtra : -openExtra) : 0);

    const octagonCenterY = Math.max(...positions.map(p => p.y)) - offset;

    return createCurvedLabel(
      labelText,
      octagonCenterX,
      octagonCenterY,
      radius,
      color,
      angleOffset,
      flipArc,
      konvaGroup
    );
  }
  
  // Closed state: Destroys everything in the opened state and creates the starting octagons and closed triangles
  const buildClosed = () => {
    konvaGroup.clearCache();
    groupShapes.forEach(s => s.destroy());
    groupShapes = [];
    isOpen = false;

    const octagons = positions.map(pos => {
      const octagon = createOctagon(pos.x, pos.y, radius, color, konvaGroup);
      groupShapes.push(octagon);
      return octagon;
    });

    const closedTriangles = positions.flatMap((pos, i) => {
      const vertices = getOctagonVertices(pos.x, pos.y, radius);
      const triangles = createClosedTriangles(pos.x, pos.y, vertices, color, konvaGroup, radius, outerSides[i]);
      groupShapes.push(...triangles);   // ... unpacks the array so that it's correctly pushed 
      return triangles;
    });

    octagons.forEach(octagon => addMultiTouchAction(octagon, openAll));
    closedTriangles.forEach(triangles => addMultiTouchAction(triangles, openAll));

    groupShapes.push(...buildLabel(false));

    layer.batchDraw();
    konvaGroup.cache();  
  };

  // Opened state: Destroys everything in the closed state and adds the inner and outer triangles
  const openAll = () => {
    if (getState() !== 'separated') return;   // If the state is idle then it won't open
    isOpen = true;

    konvaGroup.clearCache();
    groupShapes.forEach(s => s.destroy());
    groupShapes = [];

    const pendingImagePromises: Promise<void>[] = [];   // To track when all images are loaded

    const slotsPerOctagon = outerSides.map(sides => 8 + sides.length);   // 8 inner triangles and one more for each connection the octagon has

    let projectIndex = 0;
    positions.forEach((pos, i) => {
      const vertices = getOctagonVertices(pos.x, pos.y, radius);
      const slots = slotsPerOctagon[i];   // Quantity of projects that this specific octagon can display
      const octagonProjects = projects.slice(projectIndex, projectIndex + slots);
      projectIndex += slots;

      // First 8 go to the inner ones, the rest go outside
      const innerProjects = octagonProjects.slice(0, 8);
      const outerProjects = octagonProjects.slice(8);

      const inner = createInnerTriangles(pos.x, pos.y, vertices, color, konvaGroup, innerProjects, pendingImagePromises, uiLayer);
      const outer = createOuterTriangles(pos.x, pos.y, vertices, color, konvaGroup, radius, outerSides[i], outerProjects, pendingImagePromises, uiLayer);
      groupShapes.push(...inner, ...outer);
    });

    //legend 
    const legendNodes = createTopicLegend(
      konvaGroup,
      positions,
      outerSides,
      radius,
      legendItems
    );

    groupShapes.push(...legendNodes);

    // Glow mechanism
    const glowGroup = new Konva.Group;
    konvaGroup.add(glowGroup);
    glowGroup.moveToBottom();   // So that the glow is below the shapes
    groupShapes.push(glowGroup);

    const perimeterSegments: [number, number, number, number][] = [];

    positions.forEach((pos, i) => {
      // First we calculate the outer triangles perimeter
      const vertices = getOctagonVertices(pos.x, pos.y, radius);
      const height = radius;

      outerSides[i].forEach(side => {
        const current = vertices[side];
        const next = vertices[(side + 1) % 8];

        // Recompute the tip exactly as createOuterTriangles does
        const mx = (current.x + next.x) / 2;
        const my = (current.y + next.y) / 2;
        const dx = mx - pos.x;
        const dy = my - pos.y;
        const len = Math.hypot(dx, dy);
        const ux = dx / len;
        const uy = dy / len;
        const tip = {
          x: mx + ux * height,
          y: my + uy * height
        };

        perimeterSegments.push([current.x, current.y, tip.x, tip.y]);
        perimeterSegments.push([next.x, next.y, tip.x, tip.y]);
      });

// Then we put the glow on the sides that have no connections and no outer triangles
      glowSides[i].forEach(side => {
        const current = vertices[side];
        const next = vertices[(side + 1) % 8];

        const glowLine = new Konva.Line({
          points: [current.x, current.y, next.x, next.y],
          stroke: color,
          strokeWidth: 30,
          lineCap: 'round',
          opacity: 0.4,
          shadowColor: color,
          shadowBlur: 50,
          shadowOpacity: 1,
          shadowEnabled: true,
        });
        //glowLine.cache();
        glowGroup.add(glowLine);
      });
    });

    // Add the glow to the outer triangles
    perimeterSegments.forEach(([x1, y1, x2, y2]) => {
      const glowLine = new Konva.Line({
        points: [x1, y1, x2, y2],
        stroke: color,
        strokeWidth: 30,
        lineCap: 'round',
        opacity: 0.4,
        shadowColor: color,
        shadowBlur: 50,
        shadowOpacity: 1,
        shadowEnabled: true,
      });
      //glowLine.cache();
      glowGroup.add(glowLine);
    });

    glowGroup.cache();
    groupShapes.push(...buildLabel(true));

    const stage = layer.getStage();
    const onStageClick = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
      if (e.target !== stage) return;   // Target is whatever is clicked, if something other than white space is clicked, it does nothing

      const pointer = stage.getPointerPosition()!;

      // Check if click is near any octagon in this group
      const nearThisGroup = positions.some(pos => {
        const screenX = pos.x + konvaGroup.x();
        const screenY = pos.y + konvaGroup.y();
        const dist = Math.hypot(pointer.x - screenX, pointer.y - screenY);
        return dist < radius * 2.5;
      });

      if (nearThisGroup) {
        stage.off('click tap', onStageClick);
        buildClosed();
      }
    };
    stage.on('click tap', onStageClick);

    layer.batchDraw();

    Promise.all(pendingImagePromises).then(() => {
      konvaGroup.cache();
      layer.batchDraw();
    });
  };

  buildClosed();   // Default is closed
  return { buildClosed, getIsOpen: () => isOpen };
}

function createOctagon(x: number, y: number, radius: number, color: string, container: Konva.Container) {
  const octagon = new Konva.RegularPolygon({
    x,
    y,
    sides: 8,
    radius,
    fill: color,
    stroke: 'black',
    strokeWidth: 2
  });

  container.add(octagon);
  return octagon;
}

function createInnerTriangles(
  centerX: number,
  centerY: number,
  vertices: { x: number; y: number }[],
  color: string,
  container: Konva.Container,
  projects: Project[],
  pendingImagePromises: Promise<void>[], 
  uiLayer: Konva.Layer
): Konva.Node[] {
  const result: Konva.Node[] = [];

  for (let i = 0; i < vertices.length; i++) {
    const project = projects[i];
    const current = vertices[i];
    const next = vertices[(i + 1) % vertices.length];

    // Calculates each triangle's center and rotation angle 
    const triangleCenterX = (centerX + current.x + next.x) / 3;
    const triangleCenterY = (centerY + current.y + next.y) / 3;
    const angle = Math.atan2(triangleCenterY - centerY, triangleCenterX - centerX);
    let textRotation = (angle * 180) / Math.PI;

    if (textRotation > 90 || textRotation < -90) {
      textRotation += 180;
    }

    const trianglePoints = [centerX, centerY, current.x, current.y, next.x, next.y];

    const triangle = new Konva.Line({
      points: trianglePoints,
      closed: true,
      fill: color,
      stroke: 'black',
      strokeWidth: 2
    });

    container.add(triangle);
    result.push(triangle);

    /*if (project) {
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
      container.add(label);
      result.push(label);
    }*/

    if (project) {
      const layer = container.getLayer();
      if (!layer) continue;

      const {nodes, ready} = addImageToTriangle(container, layer, project, trianglePoints);
      result.push(...nodes);
      pendingImagePromises.push(ready);

      const topicNodes = createTopicCornerTriangles(container, trianglePoints, project);
      result.push(...topicNodes);
    }

    triangle.on('click tap', (e) => {
      const stage = e.target.getStage();
      const pointer = stage?.getPointerPosition();

      console.log(pointer);
      if (!pointer) return;

      const layer = e.target.getLayer();
      if (!layer) return;

      logProjectClick(project?.title ?? 'Unknown project');

      createPopup(pointer.x, pointer.y, uiLayer, {
        title: project?.title ?? "No title",
        description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean in elementum libero, at iaculis ligula. Nulla pulvinar nisl non eleifend maximus. Suspendisse potenti. Praesent pretium metus sit amet posuere ullamcorper. In eu dapibus orci, eget condimentum nisi. In a nibh nisi. Morbi nec dui maximus, viverra nisi eu, feugiat erat. Donec nec felis at erat convallis sodales. Sed est ipsum, varius sed augue nec, porttitor feugiat nulla. Donec aliquet eget purus eu congue. Aenean orci lacus, dignissim non enim in, pellentesque suscipit enim. Sed accumsan tortor vel ligula finibus, in malesuada dui auctor. Nunc eget felis in ipsum luctus pulvinar posuere in nisi. Vivamus sapien eros, lobortis facilisis mollis vitae, commodo nec eros.",  // Database doesn't have a column with a description
        imageUrl: project?.teaser_image ?? "",
        badgeType: project?.project_type as BadgeType ?? "individual",
        badge_2_Type: (project?.gen_technologies ?? 'Other')
          .split(',')
          .map(t => normalizeType(t.trim())),
        profile: project?.involved_members ?? "Unknown members"

      });
    });
  }
  return result;
}

function createOuterTriangles(
  centerX: number,
  centerY: number,
  vertices: { x: number; y: number }[],
  color: string,
  container: Konva.Container,
  radius: number,
  sides: number[] = [0, 1, 2, 3, 4, 5, 6, 7],
  projects: Project[] = [], 
  pendingImagePromises: Promise<void>[], 
  uiLayer: Konva.Layer
): Konva.Node[] {
  const height = radius;
  const result: Konva.Node[] = [];

  let projectIndex = 0;
  for (let i = 0; i < vertices.length; i++) {
    if (!sides.includes(i)) continue;  // Skip sides not in the list
    const project = projects[projectIndex];
    projectIndex++;

    const current = vertices[i];
    const next = vertices[(i + 1) % vertices.length];    // Needs modulo because the last one connects to the first 

    // Midpoint of edge
    const mx = (current.x + next.x) / 2;
    const my = (current.y + next.y) / 2;

    // How much i move to go from the vertex to the middle
    const dx = mx - centerX;
    const dy = my - centerY;

    // Actual distance without length of dx and dy
    const len = Math.hypot(dx, dy);  // Square root of dx^2 + dy^2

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

    container.add(triangle);
    result.push(triangle);

    triangle.on('click tap', (e) => {
      const stage = e.target.getStage();
      const pointer = stage?.getPointerPosition();

      console.log(pointer);
      if (!pointer) return;

      const layer = e.target.getLayer();
      if (!layer) return;

      logProjectClick(project?.title ?? 'Unknown project');

      createPopup(pointer.x, pointer.y, uiLayer, {
        title: project?.title ?? "No title",
        description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean in elementum libero, at iaculis ligula. Nulla pulvinar nisl non eleifend maximus. Suspendisse potenti. Praesent pretium metus sit amet posuere ullamcorper. In eu dapibus orci, eget condimentum nisi. In a nibh nisi. Morbi nec dui maximus, viverra nisi eu, feugiat erat. Donec nec felis at erat convallis sodales. Sed est ipsum, varius sed augue nec, porttitor feugiat nulla. Donec aliquet eget purus eu congue. Aenean orci lacus, dignissim non enim in, pellentesque suscipit enim. Sed accumsan tortor vel ligula finibus, in malesuada dui auctor. Nunc eget felis in ipsum luctus pulvinar posuere in nisi. Vivamus sapien eros, lobortis facilisis mollis vitae, commodo nec eros.",
        imageUrl: project?.teaser_image ?? "",
        badgeType: project?.project_type as BadgeType ?? "individual",
        badge_2_Type: (project?.gen_technologies ?? 'Other')
          .split(',')
          .map(t => normalizeType(t.trim())),
        profile: project?.involved_members ?? "Unknown members"

      });
    });

    /*if (project) {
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
      container.add(label);
      result.push(label);
    }*/

    if (project) {
      const layer = container.getLayer();
      if (!layer) continue;
      const {nodes, ready} = addImageToTriangle(container, layer, project, trianglePoints);
      result.push(...nodes);
      pendingImagePromises.push(ready);

      const topicNodes = createTopicCornerTriangles(container, trianglePoints, project);
      result.push(...topicNodes);
    }
  }
  return result;
}

function getOctagonVertices(centerX: number, centerY: number, radius: number) {
  const sides = 8;
  const vertices = [];

  for (let i = 0; i < sides; i++) {
    const angle = ((Math.PI * 2) / sides) * i;   // With 8 sides it's 45 degrees each slice

    // Polar to cartesian coordinates 
    vertices.push({
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle)
    });
  }

  return vertices;
}

// Using practically the same createOuterTriangles() because i need the same triangles but outside
function createClosedTriangles(
  centerX: number,
  centerY: number,
  vertices: { x: number; y: number }[],
  color: string,
  container: Konva.Container,
  radius: number,
  sides: number[] = [0, 1, 2, 3, 4, 5, 6, 7]
) {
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

    container.add(triangle);
    triangle.cache();   // Makes the website less laggy because the shadow makes it slower
    result.push(triangle);
  }
  return result;
}

function shadeColor(color: string, percent: number) {
  const num = parseInt(color.replace('#', ''), 16);   // 16 because the number is in hexadecimal
  const r = Math.min(255, Math.max(0, (num >> 16) + percent));   // Right shift so we get only the first 8 bits (R)
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + percent));   // Shifts right by 8 bits and removes the red bits
  const b = Math.min(255, Math.max(0, (num & 0xff) + percent));   // Removes the red and green bits
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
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

async function loadThumbnailImage(src: string): Promise<HTMLCanvasElement> {
  const cachedThumbnail = thumbnailCache.get(src);

  if (cachedThumbnail){
    return cachedThumbnail;
  }

  const image = await loadImage(src);

  const maxWidth = 400;
  const maxHeight = 300;
  const scale = Math.min(maxWidth / image.width, maxHeight / image.height, 1);   // Scale down if the image is larger than the max dimensions

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to get canvas context');
  }

  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  thumbnailCache.set(src, canvas);
  return canvas;



}




function crop(image: HTMLImageElement | HTMLCanvasElement, targetWidth: number, targetHeight: number, focusX = 0.5, focusY = 0.5) {
  const imageRatio = image.width / image.height;
  const targetRatio = targetWidth / targetHeight;

  let cropWidth = image.width;
  let cropHeight = image.height;

  if (imageRatio > targetRatio) {
    cropWidth = image.height * targetRatio;
  } else {
    cropHeight = image.width / targetRatio;
  }

  const cropX = (image.width - cropWidth) * focusX;
  const cropY = (image.height - cropHeight) * focusY;

  return {
    x: cropX,
    y: cropY,
    width: cropWidth,
    height: cropHeight
  };
}

/*
async function addImageToTriangle(container: Konva.Container, layer: Konva.Layer, project: Project, points: number[]){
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
    container.add(group);

    const outline = new Konva.Line({
        points,
        closed: true,
        stroke: 'black',
        strokeWidth: 2,
        listening: false
      });
    container.add(outline);

    layer.batchDraw();
}*/

function addImageToTriangle(container: Konva.Container, layer: Konva.Layer, project: Project, points: number[]): { nodes: Konva.Node[]; ready: Promise<void> } {
  const imgGroup = new Konva.Group({
    listening: false,
    clipFunc: (ctx) => {
      ctx.beginPath();
      ctx.moveTo(points[0], points[1]);
      ctx.lineTo(points[2], points[3]);
      ctx.lineTo(points[4], points[5]);
      ctx.closePath();
    }
  });

  const outline = new Konva.Line({
    points,
    closed: true,
    stroke: 'black',
    strokeWidth: 2,
    listening: false
  });

  container.add(imgGroup);
  container.add(outline);

  // Fill image asynchronously but nodes are already tracked
  const ready = loadThumbnailImage(project.teaser_image).then(image => {
    const xs = [points[0], points[2], points[4]];
    const ys = [points[1], points[3], points[5]];
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const width = maxX - minX, height = maxY - minY;
    const croppedImage = crop(image, width, height, 0.5, 0);
    const konvaImage = new Konva.Image({
      image, x: minX, y: minY, width, height, crop: croppedImage
    });
    imgGroup.add(konvaImage);
    imgGroup.cache();
  }).catch(() => {});

  return { nodes: [imgGroup, outline], ready };
}

function preloadProjectImages(projects: Project[]) {
  projects.forEach(project => {
    if (project.teaser_image) {
      loadThumbnailImage(project.teaser_image).catch(() => {
        console.warn(`Failed to load image for project ${project.title}`);
      });
    }
  });
}

function createCurvedLabel(
  text: string,
  centerX: number,
  centerY: number,
  radius: number,
  color: string,
  angleOffset: number,   // Determines position around octagon
  flipArc: boolean,
  container: Konva.Container
): Konva.Node[] {

  const result: Konva.Node[] = [];
  const chars = flipArc ? text.split('').reverse() : text.split('');
  const angleStep = text === 'INDIVIDUAL' ? 0.15 : 0.25;   // Space between the chars
  const arcRadiusMultiplier = text === 'INDIVIDUAL' ? 2.5 : 1.5
  const arcRadius = radius * arcRadiusMultiplier;   // How far the letters are from the octagon group
  const startAngle = angleOffset - ((chars.length - 1) * angleStep) / 2;

  // Each character gets it's own angle and position
  chars.forEach((char, i) => {
    const angle = startAngle + i * angleStep;
    const x = centerX + arcRadius * Math.cos(angle);
    const y = centerY + arcRadius * Math.sin(angle);
    const rotation = flipArc ? (angle * 180) / Math.PI - 90 : (angle * 180) / Math.PI + 90;

    const label = new Konva.Text({
      x,
      y,
      text: char,
      fontSize: 80,
      fontFamily: 'Arial Black, sans-serif',
      fontStyle: 'bold',
      fill: color,
      rotation,
      offsetY: 25
    });

    const charWidth = label.width();
    label.offsetX(charWidth / 2);

    container.add(label);
    result.push(label);
  });

  return result;
}

const topicStyles = {
  AR: { label: 'AR', fill: "#46adf5", stroke: '#463ef5' },
  VR: { label: 'VR', fill: "#d27fff", stroke: '#60007f' },
  PHYS_COMP: { label: 'Physical Computing', fill: "#22b573", stroke: '#006a50' },
  AI: { label: 'AI', fill: "#ff9e28", stroke: '#b77500' },
  Other: { label: 'Other', fill: "#ff534f", stroke: '#aa0004' },

}
type TopicKey = keyof typeof topicStyles;

type LegendItem = {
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

function createTopicCornerTriangles(container: Konva.Container, points: number[], project: Project): Konva.Node[] {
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

function createTopicLegend(container: Konva.Container, positions: {x: number, y: number} [], outerSides: number[][], radius: number, items: LegendItem[]): Konva.Node[] {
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