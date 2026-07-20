<script lang="ts">
    import { loadProjects } from '$lib/data/projects';
    import { createCanvas } from '$lib/website/createCanvas';
    import { onMount } from 'svelte';
    
    let container: HTMLDivElement | null = null;
    let projectCount = $state(0);
    onMount(async () => {
        const projects = await loadProjects();

        console.log('Projects:', projects);
        console.log('First Project:', projects[0]?.title);
        projectCount = projects.length;
        
        if (container!) {
            createCanvas(container, projects);
        }
    });
</script>

<style> 
  @font-face {
    font-family: 'Signika';
    src: url('/fonts/Signika-Bold.ttf') format('ttf');
    font-weight: 700;
    font-style: bold;
    font-display: swap;
  }

  @font-face {
    font-family: 'Signika';
    src: url('/fonts/Signika-Light.ttf') format('ttf');
    font-weight: 300;
    font-style: light;
    font-display: swap;
  }

  :global(html),
  :global(body){ margin: 0; }
  div {
    width: 100vw;
    height: 100vh;
    touch-action: none; 
  }
</style>

<div bind:this={container}></div>
