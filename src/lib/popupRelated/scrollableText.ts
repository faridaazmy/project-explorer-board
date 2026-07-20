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
    width: width + 10;
    height = height + 40;

    const SCROLLBAR_WIDTH = 6;
    const SCROLLBAR_GAP = 12;
    const TEXT_PADDING_TOP = 80;
    const textAreaWidth = width - SCROLLBAR_WIDTH - SCROLLBAR_GAP;

    const trackHeight = height - TEXT_PADDING_TOP;

    const textGroup = new Konva.Group({
        x,
        y,
        clip: { x: 0, y: TEXT_PADDING_TOP, width: textAreaWidth, height: trackHeight }
    });

    const textNode = new Konva.Text({
        x: 9,
        y: TEXT_PADDING_TOP,
        text,
        fontSize: 18,
        fill: '#333',
        width: textAreaWidth,
        wrap: 'word',
    });

    textGroup.add(textNode);
    group.add(textGroup);


    const scrollbarX = x + textAreaWidth + SCROLLBAR_GAP;
    const scrollbarY = y + TEXT_PADDING_TOP;

    const scrollbarTrack = new Konva.Rect({
        x: scrollbarX,
        y: scrollbarY,
        width: SCROLLBAR_WIDTH,
        height: trackHeight,
        fill: '#000000',
        opacity: 0.08,
        cornerRadius: SCROLLBAR_WIDTH / 2,
        listening: false,
    });

    const scrollbarThumb = new Konva.Rect({
        x: scrollbarX,
        y: scrollbarY,
        width: SCROLLBAR_WIDTH,
        height: trackHeight,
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
        const textHeight = textNode.height() - TEXT_PADDING_TOP;
        const isScrollable = textHeight > trackHeight;

        scrollbarTrack.visible(isScrollable);
        scrollbarThumb.visible(isScrollable);

        if (!isScrollable) return;

        const thumbHeight = Math.max((trackHeight / (textHeight + TEXT_PADDING_TOP)) * trackHeight, 20);
        const maxThumbTravel = trackHeight - thumbHeight;

        const minY = -(textHeight - trackHeight) + TEXT_PADDING_TOP;
        const scrollRange = TEXT_PADDING_TOP - minY;
        const scrollProgress = scrollRange !== 0 ? (TEXT_PADDING_TOP - textNode.y()) / scrollRange : 0;
        const thumbY = scrollbarY + scrollProgress * maxThumbTravel;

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

    function scrollBy(delta: number) {
        const textHeight = textNode.height() - TEXT_PADDING_TOP;
        const newY = textNode.y() - delta;
        const minY = -(textHeight - trackHeight) + TEXT_PADDING_TOP;
        textNode.y(Math.max(minY, Math.min(TEXT_PADDING_TOP, newY)));
        updateScrollbar();
        flashScrollbar();
        layer.batchDraw();
    }

    textGroup.on('wheel', (e) => {
        e.evt.preventDefault();
        scrollBy(e.evt.deltaY * 0.5);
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
        scrollBy(delta);
    });

    textGroup.on('touchend', () => {
        lastTouchY = null;
    });


    updateScrollbar();
    flashScrollbar();
}