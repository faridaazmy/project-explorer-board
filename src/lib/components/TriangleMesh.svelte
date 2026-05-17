<script lang="ts">
    type Point = {
        x: number;
        y: number;
        category: string;
    };

    type Triangle = {points: Point[]};
    
    let { triangles }: { triangles: Triangle[] } = $props();

    import { dummyCategories } from "$lib/data/dummyData";

    function getColor(id: string) {
        return dummyCategories.find(c => c.id === id)?.color ?? "white";
    }

    function getDominantCategory(triangle: Triangle): string {
        const counts: Record<string, number> = {};

        for (const p of triangle.points) {
            counts[p.category] = (counts[p.category] || 0) + 1;
        }

        return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    }
</script>

<svg width="100%" height="100%" viewBox="0 0 1000 800">
    {#each triangles as triangle}
        <polygon
            points={triangle.points.map(p => `${p.x},${p.y}`).join(" ")}
            fill={getColor(getDominantCategory(triangle))}
            stroke="black"
            stroke-width="2"
        />
    {/each}
</svg>

<style>
    svg {
        width: 100vw;
        height: 100vh;
        background: #ffffff;
    }
</style>