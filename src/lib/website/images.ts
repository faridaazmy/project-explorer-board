import Konva from 'konva';
import type { Project } from '../data/projects';

const imageCache = new Map<string, HTMLImageElement>();
const thumbnailCache = new Map<string, HTMLCanvasElement>();

//Loads an image and caches it for future use.
export function loadImage(src: string): Promise<HTMLImageElement> {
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

//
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

//crops the image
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

export function addImageToTriangle(container: Konva.Container, layer: Konva.Layer, project: Project, points: number[]): { nodes: Konva.Node[]; ready: Promise<void> } {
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

  /*const outline = new Konva.Line({
    points,
    closed: true,
    stroke: 'white',
    strokeWidth: 2,
    listening: false
  });*/

  container.add(imgGroup);
  //container.add(outline);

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
    layer.batchDraw();
  }).catch(() => {});

  return { nodes: [imgGroup] , ready };
}

export function preloadProjectImages(projects: Project[]) {
  projects.forEach(project => {
    if (project.teaser_image) {
      loadThumbnailImage(project.teaser_image).catch(() => {
        console.warn(`Failed to load image for project ${project.title}`);
      });
    }
  });
}
