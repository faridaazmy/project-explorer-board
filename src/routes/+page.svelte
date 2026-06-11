<!--<script lang="ts">
  import TriangleCluster from '$lib/components/TriangleCluster.svelte';
  import { fundingGroups } from '$lib/data/dummyData';

</script>

{#each fundingGroups as group}
  <TriangleCluster group={group}/>
{/each}-->

<script lang="ts">
    import { onMount } from 'svelte';
    import { createCanvas } from '$lib/konva/createCanvas';
    import { loadProjects}  from '$lib/data/projects';
    
    let container: HTMLDivElement | null = null;
    let projectCount = $state(0);
    onMount(async () => {
        const projects = await loadProjects();

        console.log('Projects:', projects);
        console.log('First Project:', projects[0]?.title);
        projectCount = projects.length;


        if (container) {
        createCanvas(container);
        }
    });
</script>

<style>
  div {
    width: 100vw;
    height: 100vh;
  }
</style>

<div bind:this={container}></div>

<p>Projects loaded: {projectCount}</p>