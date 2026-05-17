import { Delaunay } from "d3-delaunay";

type Point = {
    x: number;
    y: number;
    category: string;
};

export function triangulate(points: Point[]) {
    const delaunay = Delaunay.from(points, p => p.x, p => p.y);
    const triangles: {points: Point[];}[] = [];
    const t = delaunay.triangles;

    for (let i = 0; i < t.length; i += 3) {
        const a = points[t[i]];
        const b = points[t[i + 1]];
        const c = points[t[i + 2]];

        triangles.push({points: [a, b, c]});
    }

    return triangles;
}