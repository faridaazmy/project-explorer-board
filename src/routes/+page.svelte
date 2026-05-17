<script lang="ts">
    import TriangleMesh from "$lib/components/TriangleMesh.svelte";
    import {dummyCategories, type Category} from "$lib/data/dummyData";
    import {generateCluster, type Point} from "$lib/algorithms/generateCluster";
    import {triangulate} from "$lib/algorithms/triangulate";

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

    const triangles = triangulate(allPoints);
</script>

<TriangleMesh {triangles} />