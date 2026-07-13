


import Konva from 'konva';

export type Badge_2_Type = 'AR' | 'VR' | 'PHYS_COMP' | 'AI' | 'Other' | 'Mobile' | 'Large_Displ' | 'Touch' | 'Desktop';

const KNOWN_TYPES: Badge_2_Type[] = ['AR', 'VR', 'PHYS_COMP', 'AI', 'Large_Displ', 'Mobile', 'Touch', 'Desktop'];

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
    Mobile: { fill: '#7be0f1', text: 'black' },
    Desktop: { fill: '#af2ed2', text: 'black' },
    Large_Displ: { fill: '#ff514e', text: 'black' },
    Touch: { fill: '#ff5f00', text: 'black' },
    Other: { fill: '#ff534f', text: 'black' }
};

const BADGE_2_LABELS: Record<Badge_2_Type, string> = {
    AR: 'AR',
    VR: 'VR',
    PHYS_COMP: 'Physical Computing',
    AI: 'AI',
    Touch: 'Touch',
    Large_Displ: 'Large Display',
    Mobile: 'Mobile',
    Desktop: 'Desktop',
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

    const height = 18;
    const gap = 4;

    const BADGE_WIDTHS: Record<Badge_2_Type, number> = {
        AR: 70,
        VR: 70,
        PHYS_COMP: 110,
        AI: 70,
        Other: 70,
        Touch: 70,
        Mobile: 70,
        Large_Displ: 110,
        Desktop: 70,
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
            fontSize: 12,
            fill: colors.text,
            align: 'center',
            verticalAlign: 'middle',
        }));
        offsetX += width + gap;
    });

    layer.batchDraw();
}
