import Konva from 'konva';

export function createScrollableText(
    group: Konva.Group,
    layer: Konva.Layer,
    text: string,
    x: number,
    y: number,
    width: number,
    height: number
) {
    const textGroup = new Konva.Group({
        x,
        y,
        clip: { x: 0, y: 0, width, height }
    });

    const textNode = new Konva.Text({
        x: 5,
        y: 0,
        text,
        fontSize: 12,
        fill: '#333',
        width,
        wrap: 'word',
    });

    textGroup.add(textNode);
    group.add(textGroup);

    textGroup.on('wheel', (e) => {
        e.evt.preventDefault();
        const textHeight = textNode.height();
        const newY = textNode.y() - e.evt.deltaY * 0.5;
        const minY = -(textHeight - height);
        textNode.y(Math.max(minY, Math.min(0, newY)));
        layer.draw();
    });
    let lastTouchY: number | null = null;

    textGroup.on('touchstart', (e) => {
        if (e.evt.touches.length === 2) {
            lastTouchY = (e.evt.touches[0].clientY + e.evt.touches[1].clientY) / 2;
            group.draggable(false);
        }
    });

    textGroup.on('touchmove', (e) => {
        if (e.evt.touches.length !== 2) return;
        e.evt.preventDefault();
        group.draggable(false);

        const currentY = (e.evt.touches[0].clientY + e.evt.touches[1].clientY) / 2;
        const delta = lastTouchY !== null ? lastTouchY - currentY : 0;
        lastTouchY = currentY;

        const textHeight = textNode.height();
        const newY = textNode.y() - delta;
        const minY = -(textHeight - height);
        textNode.y(Math.max(minY, Math.min(0, newY)));
        layer.draw();
    });

    textGroup.on('touchend', (e) => {
        lastTouchY = null;
        if (e.evt.touches.length === 0) {
            group.draggable(true);
        }
    });
}
