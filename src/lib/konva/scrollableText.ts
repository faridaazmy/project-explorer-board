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

    const SCROLLBAR_WIDTH = 6;
    const SCROLLBAR_GAP = 6;
    const textAreaWidth = width - SCROLLBAR_WIDTH - SCROLLBAR_GAP;

    const textGroup = new Konva.Group({
        x,
        y,
        clip: { x: 0, y: 0, width: textAreaWidth, height }
    });

    const textNode = new Konva.Text({
        x: 5,
        y: 0,
        text,
        fontSize: 12,
        fill: '#333',
        width: textAreaWidth,
        wrap: 'word',
    });

    textGroup.add(textNode);
    group.add(textGroup);


    const scrollbarX = x + textAreaWidth + SCROLLBAR_GAP;

    const scrollbarTrack = new Konva.Rect({
        x: scrollbarX,
        y,
        width: SCROLLBAR_WIDTH,
        height,
        fill: '#000000',
        opacity: 0.08,
        cornerRadius: SCROLLBAR_WIDTH / 2,
        listening: false,
    });

    const scrollbarThumb = new Konva.Rect({
        x: scrollbarX,
        y,
        width: SCROLLBAR_WIDTH,
        height,
        fill: '#888888',
        opacity: 0.6,
        cornerRadius: SCROLLBAR_WIDTH / 2,
        listening: false,
    });

    group.add(scrollbarTrack);
    group.add(scrollbarThumb);

    const groupDraggableByDefault = group.draggable();

    function guardDragForTouches(e: Konva.KonvaEventObject<TouchEvent>) {
        const touchCount = e.evt.touches?.length ?? 0;

        if (touchCount >= 2) {
            if (e.evt.cancelable) e.evt.preventDefault();
            if (group.isDragging()) group.stopDrag();
            group.draggable(false);
        } else {
            group.draggable(groupDraggableByDefault);
        }
    }

    group.on('touchstart.multiTouchGuard touchmove.multiTouchGuard', guardDragForTouches);
    group.on('touchend.multiTouchGuard touchcancel.multiTouchGuard', guardDragForTouches);

    function updateScrollbar() {
        const textHeight = textNode.height();
        const isScrollable = textHeight > height;


        scrollbarTrack.visible(isScrollable);
        scrollbarThumb.visible(isScrollable);

        if (!isScrollable) return;

        const thumbHeight = Math.max((height / textHeight) * height, 20); // 20px min so it stays grabbable/visible
        const maxThumbTravel = height - thumbHeight;

        const minY = -(textHeight - height);
        const scrollProgress = minY !== 0 ? textNode.y() / minY : 0; // 0 = top, 1 = bottom
        const thumbY = y + scrollProgress * maxThumbTravel;

        scrollbarThumb.height(thumbHeight);
        scrollbarThumb.y(thumbY);
    }

    let fadeTimeout: ReturnType<typeof setTimeout> | null = null;

    function flashScrollbar() {
        scrollbarThumb.opacity(0.6);
        scrollbarTrack.opacity(0.08);
        layer.batchDraw();

        if (fadeTimeout) clearTimeout(fadeTimeout);
        fadeTimeout = setTimeout(() => {
            scrollbarThumb.to({ opacity: 0.2, duration: 0.4 });
            scrollbarTrack.to({ opacity: 0, duration: 0.4 });
        }, 800);
    }

    textGroup.on('wheel', (e) => {
        e.evt.preventDefault();
        const textHeight = textNode.height();
        const newY = textNode.y() - e.evt.deltaY * 0.5;
        const minY = -(textHeight - height);
        textNode.y(Math.max(minY, Math.min(0, newY)));
        updateScrollbar();
        flashScrollbar();
        layer.batchDraw();
    });

    let lastTouchY: number | null = null;

    textGroup.on('touchstart', (e) => {
        if (e.evt.touches.length === 2) {
            lastTouchY = (e.evt.touches[0].clientY + e.evt.touches[1].clientY) / 2;
        }
    });

    textGroup.on('touchmove', (e) => {
        if (e.evt.touches.length !== 2) return;
        e.evt.preventDefault();
        const currentY = (e.evt.touches[0].clientY + e.evt.touches[1].clientY) / 2;
        const delta = lastTouchY !== null ? lastTouchY - currentY : 0;
        lastTouchY = currentY;
        const textHeight = textNode.height();
        const newY = textNode.y() - delta;
        const minY = -(textHeight - height);
        textNode.y(Math.max(minY, Math.min(0, newY)));
        updateScrollbar();
        flashScrollbar();
        layer.batchDraw();
    });

    textGroup.on('touchend', () => {
        lastTouchY = null;
    });


    updateScrollbar();
    flashScrollbar();
}