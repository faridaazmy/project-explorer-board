
<script lang="ts">
    import TriangleCluster from '$lib/components/TriangleCluster.svelte';
    import { fundingGroups } from '$lib/data/dummyData';

</script>

{#each fundingGroups as group}
  <TriangleCluster group={group} />
{/each}