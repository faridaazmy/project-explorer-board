<script lang="ts">
  import TriangleCluster from '$lib/components/TriangleCluster.svelte';
  import { fundingGroups } from '$lib/data/dummyData';

</script>

{#each fundingGroups as group}
  <TriangleCluster group={group}/>
{/each}

<!-- <script lang="ts">
  import { onMount } from 'svelte';
  import { createCanvas } from '$lib/konva/createCanvas';

  let container: HTMLDivElement | null = null;

  onMount(() => {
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

<div bind:this={container}></div> -->