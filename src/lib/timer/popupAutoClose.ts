import Konva from 'konva';
import { removePopup } from '../popupRelated/popup';

const IDLE_BEFORE_WARNING_MS = 40000;   // How long popup waits before warning appears
const COUNTDOWN_SECONDS = 5;

export function attachAutoClose(group: Konva.Group, layer: Konva.Layer) {
    let idleTimeout: ReturnType<typeof setTimeout> | null = null;
    let countdownInterval: ReturnType<typeof setInterval> | null = null;
    let overlay: Konva.Group | null = null;

    const clearTimers = () => {
        if (idleTimeout) clearTimeout(idleTimeout);
        if (countdownInterval) clearInterval(countdownInterval);
        idleTimeout = null;
        countdownInterval = null;
    };

    const removeOverlay = () => {
        if (overlay) {
            overlay.destroy();
            overlay = null;
            layer.batchDraw();
        }
    };

    // Called on any interaction: cancels warning and restarts the idle clock
    const resetIdleTimer = () => {
        if (!group.getStage()) return;

        clearTimers();
        removeOverlay();
        idleTimeout = setTimeout(showWarning, IDLE_BEFORE_WARNING_MS);
    };

    const showWarning = () => {
        if (!group.getStage()) return;

        let secondsLeft = COUNTDOWN_SECONDS;
        const rect = group.findOne<Konva.Rect>('Rect');
        const width = rect?.width() ?? 450;
        const height = rect?.height() ?? 300;

        overlay = new Konva.Group();

        const background = new Konva.Rect({
            width,
            height,
            fill: 'black',
            opacity: 0.6,
            cornerRadius: 8,
        });

        const text = new Konva.Text({
            width,
            height,
            text: `Closing in ${secondsLeft}s\nTap to keep open`,
            fontSize: 30,
            fill: 'white',
            align: 'center',
            verticalAlign: 'middle',
        });

        overlay.add(background);
        overlay.add(text);
        group.add(overlay);
        overlay.moveToTop();
        layer.batchDraw();

        overlay.on('click tap', (e) => {
            e.cancelBubble = true;
            resetIdleTimer();   // Tapping reactivates the popup
        });

        countdownInterval = setInterval(() => {
            if (!group.getStage()) {
                clearTimers();
                return;
            }

            secondsLeft--;
            if (secondsLeft <= 0) {
                clearTimers();
                removePopup(group, layer);
                return;
            }

            text.text(`Closing in ${secondsLeft}s\nTap to keep open`);
            layer.batchDraw();
        }, 1000);
    };

    // Any click/drag on the popup counts as activity
    group.on('click tap dragmove wheel touchmove', (e) => {
        e.cancelBubble = true;
        resetIdleTimer();
    });

    resetIdleTimer();   // Start the clock as soon as the popup opens
}