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
        x: 0,
        y: 0,
        text,
        fontSize: 11,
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
}