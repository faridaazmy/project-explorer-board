<script lang="ts">
    // import type { FundingGroup, Project } from '$lib/data/dummyData';
    import type TrianglePopup from './TrianglePopup.svelte';
    const { group } = $props<{ group: FundingGroup }>();

    let isOpen = false; //controls whether shape is folded or unfolded

    const centerX = 100;
    const centerY = 100;
    const trianglesPerOctagon = 8;
    const closedRadius = 28;
    const openRadius = 150;

    function toggleOpen() {
        isOpen = !isOpen;
    }

    function openPopup(project: Project) {
        selectedProject = project;
        popupVisible = true;
    }
    function closePopup() {
        popupVisible = false;
        selectedProject = null;
    }



    function getTriangles() {
        return isOpen ? getOpenTriangles() : getClosedTriangles();
    }

    function getOpenTriangles(){
        return group.projects.map((project: Project, index: number) => {
            const total = group.projects.length;
            const angle = (index * Math.PI * 2) / total;

            return{
                project, 
                x: centerX + openRadius * Math.cos(angle),
                y: centerY + openRadius * Math.sin(angle),
                rotation: (angle * 180) / Math.PI + 90
            };
        });
    }

    function getClosedTriangles(){
        return group.projects.map((project: Project, projectIndex: number) => {
            const octagonIndex = Math.floor(projectIndex / trianglesPerOctagon);
            const slotIndex = projectIndex % trianglesPerOctagon;

            const angle = (slotIndex * Math.PI * 2) / trianglesPerOctagon;

            const octagonCenterX = 50 + octagonIndex * 84;
            const octagonCenterY = centerY ;

            return {
                project,
                x: octagonCenterX,
                y: octagonCenterY,
                rotation: (angle * 180) / Math.PI,
                foldShade: slotIndex % 2 === 0 ? 1 : 0.75
            }
        });
    }
</script>

<svg width="600" height="200" >
        {#each getTriangles() as triangle}
            <polygon 
            points={isOpen ? '0,-35 30,20 -30,20' : '0,0 42,-18 42,18'}
            fill={group.color} 
            fill-opacity={triangle.foldShade}
            transform={`translate(${triangle.x}, ${triangle.y}) rotate(${triangle.rotation})`}
            stroke="#333"
            stroke-width="1"
            stroke-opacity="0.45"
             />
        {/each}
</svg>


<div style="
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: red;
    padding: 30px;
    color: white;
    font-size: 24px;
    z-index: 9999;
">
    POPUP TEST
</div>