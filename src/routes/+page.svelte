<<<<<<< HEAD
<script lang="ts">
    import { generateCluster, type Point } from "$lib/algorithms/generateCluster";
    import { triangulate } from "$lib/algorithms/triangulate";
    import TriangleMesh from "$lib/components/TriangleMesh.svelte";
    import { dummyCategories, type Category } from "$lib/data/dummyData";

    let allPoints: Point[] = [];

    dummyCategories.forEach((category: Category) => {
        const cluster = generateCluster(
            category.x,
            category.y,
            category.count,
            category.id
        );

        allPoints.push(...cluster);
    });

    const triangles = triangulate(allPoints).map((t, index) => ({
        points: t.points,
        id: `triangle-${index}`,
        level: 0,
        categoryId: t.points[0].category
    }));

    const regions = dummyCategories.map(category => ({
        id: category.id,
        label: category.label,
        color: category.color,
        topics: category.topics,
        triangles: triangles.filter(t => t.categoryId === category.id),
        expanded: false
    }));
</script>

<TriangleMesh {regions} />
=======
<h1>Welcome to SvelteKit</h1>
<p>Visit <a href="https://svelte.dev/docs/kit">svelte.dev/docs/kit</a> to read the documentation</p>

>>>>>>> main
