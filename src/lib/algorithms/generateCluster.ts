export type Point = {
    x: number;
    y: number;
    category: string;
};

export function generateCluster(centerX: number, centerY: number, count: number, category: string): Point[] {
    const points: Point[] = [];

    for (let i = 0; i < count; i++) {
        // Random angle and radius so that's not constant 
        const angle = Math.random() * Math.PI * 2;
        const radius = 100 + Math.random() * 120;

        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;

        points.push({x, y, category});
    }

    return points;
}