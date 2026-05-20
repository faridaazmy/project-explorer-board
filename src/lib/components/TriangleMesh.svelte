<script lang="ts">
    type Point = {
        x: number;
        y: number;
        category: string;
    };

    type Region = {
        id: string;
        label: string;
        color: string;
        topics: Topic[];
        triangles: Triangle[];
        topicTriangles?: Triangle[];
        expanded: boolean;
    }

    type Triangle = {points: Point[]; id:string; level: number; categoryId: string};
    
    let { regions }: { regions: Region[] } = $props();
    

    import { triangulate } from "$lib/algorithms/triangulate";
    import type { Topic } from "$lib/data/dummyData";

    /*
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
    */

    function handleRegionKeydown(event: KeyboardEvent, region: Region) {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            handleRegionClick(region);
        }
    }

    function handleRegionClick(region: Region) {
        regions = regions.map(currentRegion => {
            if (currentRegion.id !== region.id) {
                return currentRegion;
            }
            return {
                ...currentRegion,
                expanded: true,
                topicTriangles: currentRegion.topicTriangles ?? subdivideRegion(currentRegion)
            }
        });
    }

    function randomPointInTriangle(a: Point, b: Point, c: Point): Point {
        const r1 = Math.random();
        const r2 = Math.random();
        const sqrtR1 = Math.sqrt(r1);

        return {
            x: (1 - sqrtR1) * a.x + (sqrtR1 * (1 - r2)) * b.x + (sqrtR1 * r2) * c.x,
            y: (1 - sqrtR1) * a.y + (sqrtR1 * (1 - r2)) * b.y + (sqrtR1 * r2) * c.y,
            category: ""
        }
    }

    function subdivideRegion(region:Region): Triangle[]{
        return region.triangles.flatMap(triangle => {
            return subdivideTriangleIntoTopics(triangle, region);
        });
    }

    
    function subdivideTriangleIntoTopics(parent: Triangle, region: Region): Triangle[]{
        const interiorPoints = 1;
        const topicIds = region.topics.map(topic => topic.id);

        const [a, b, c] = parent.points;
        const points: Point[] = [a, b, c];
        for (let i = 0; i < interiorPoints; i++){
            const point = randomPointInTriangle(a, b, c);
            point.category = topicIds[i % topicIds.length];
            points.push(point);
        }

        return triangulate(points).map((t, index) => ({
            points: t.points,
            id: `${parent.id}-topic-${index}`,
            level: parent.level + 1,
            categoryId: topicIds[index % topicIds.length]
        }));
    
    }    
        
    function getTopicColor(topicId: string) {
        for (const region of regions) {
            const topic = region.topics.find(t => t.id === topicId);
            if (topic) {
                return topic.color;
            }
        }
        return "white";
    }
    
    


</script>

<svg width="100%" height="100%" viewBox="0 0 1000 800">
    {#each regions as region (region.id)}
        <g
            role="button"
            tabindex="0"
            onclick={() => handleRegionClick(region)} 
            onkeydown={(event) => handleRegionKeydown(event, region)}
            style="cursor: pointer;"  
        >
            {#each region.expanded && region.topicTriangles ? region.topicTriangles : region.triangles as triangle (triangle.id)}
            <polygon
                points={triangle.points.map(p => `${p.x},${p.y}`).join(" ")}
                fill={region.expanded ? getTopicColor(triangle.categoryId) : region.color}
                stroke="black"
                stroke-width="2"
            />
            {/each}
        </g>
    {/each}
</svg>

<style>
    svg {
        width: 100vw;
        height: 100vh;
        background: #ffffff;
    }
</style>