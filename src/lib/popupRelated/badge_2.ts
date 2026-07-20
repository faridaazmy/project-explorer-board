import Konva from 'konva';

export type Badge_2_Type = 'AR' | 'VR' | 'PHYS_COMP' | 'AI' | 'Other' | 'MOBILE' | 'LARGE_DISPL' | 'TOUCH' | 'DESKTOP';

const KNOWN_TYPES: Badge_2_Type[] = ['AR', 'VR', 'PHYS_COMP', 'AI', 'LARGE_DISPL', 'MOBILE', 'TOUCH', 'DESKTOP'];

export function normalizeType(rawType: string): Badge_2_Type {
    if (KNOWN_TYPES.includes(rawType as Badge_2_Type)) {
        return rawType as Badge_2_Type;
    }
    return 'Other';
}

const BADGE_2_COLORS: Record<Badge_2_Type, { fill: string; text: string }> = {
    AR: { fill: '#46adf5', text: 'black' },
    VR: { fill: '#d27fff', text: 'black' },
    PHYS_COMP: { fill: '#22b573', text: 'black' },
    AI: { fill: '#ff9e28', text: 'black' },
    MOBILE: { fill: '#7be0f1', text: 'black' },
    DESKTOP: { fill: '#af2ed2', text: 'black' },
    LARGE_DISPL: { fill: '#ff8280', text: 'black' },
    TOUCH: { fill: '#ff5f00', text: 'black' },
    Other: { fill: '#ff534f', text: 'black' }
};

const BADGE_2_LABELS: Record<Badge_2_Type, string> = {
    AR: 'AR',
    VR: 'VR',
    PHYS_COMP: 'Physical Computing',
    AI: 'AI',
    TOUCH: 'Touch',
    LARGE_DISPL: 'Large Display',
    MOBILE: 'Mobile',
    DESKTOP: 'Desktop',
    Other: 'Other'
};

export function createTechBadges(
    group: Konva.Group,
    layer: Konva.Layer,
    types: Badge_2_Type | Badge_2_Type[],
    x: number,
    y: number
) {
    const typeArray = Array.isArray(types) ? types : [types];
    const uniqueTypes = [...new Set(typeArray)];

    const height = 30;
    const gap = 5;

    const BADGE_WIDTHS: Record<Badge_2_Type, number> = {
        AR: 50,
        VR: 50,
        PHYS_COMP: 165,
        AI: 50,
        Other: 60,
        TOUCH: 60,
        MOBILE: 70,
        LARGE_DISPL: 120,
        DESKTOP: 80,
    };


    let offsetX = x;  // ← dynamisch statt index * width
    uniqueTypes.forEach((type) => {
        const colors = BADGE_2_COLORS[type];
        const label = BADGE_2_LABELS[type];
        const width = BADGE_WIDTHS[type];

        /*typeArray.forEach((type, index) => {
            const colors = BADGE_2_COLORS[type];
            const label = BADGE_2_LABELS[type];
            const offsetX = x + index * (width + gap);*/

        group.add(new Konva.Rect({
            x: offsetX, y, width, height,
            fill: colors.fill,
            cornerRadius: height / 2,
            opacity: 0.8,
            stroke: 'black',
            strokeWidth: 0.5,
        }));

        group.add(new Konva.Text({
            x: offsetX, y, width, height,
            text: label,
            fontSize: 16,
            fill: colors.text,
            align: 'center',
            verticalAlign: 'middle',
        }));
        offsetX += width + gap;
    });

    layer.batchDraw();
}
