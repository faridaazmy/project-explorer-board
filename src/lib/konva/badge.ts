import Konva from 'konva';

export type BadgeType = 'individual' | 'founded' | 'dissertation';


const BADGE_COLORS: Record<BadgeType, { fill: string; text: string }> = {
    individual: { fill: '#9ac33b', text: 'black' },
    founded: { fill: '#ff7bac', text: 'black' },
    dissertation: { fill: '#ffd428', text: 'black' }
};

export function createBadge(
    group: Konva.Group,
    layer: Konva.Layer,
    type: BadgeType,
    x: number,
    y: number
) {
    const colors = BADGE_COLORS[type];
    const label = type.charAt(0).toUpperCase() + type.slice(1);
    const width = 70;
    const height = 18;


    const pill = new Konva.Rect({
        x,
        y,
        width,
        height,
        fill: colors.fill,
        cornerRadius: height / 2,
        opacity: 0.8,
        stroke: 'black',
        strokeWidth: 0.5,
    });

    const text = new Konva.Text({
        x,
        y,
        width,
        height,
        text: label,
        fontSize: 12,
        fill: colors.text,
        align: 'center',
        verticalAlign: 'middle',
    });

    group.add(pill);
    group.add(text);
    layer.draw();


}