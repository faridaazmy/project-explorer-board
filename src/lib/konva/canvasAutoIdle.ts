import Konva from 'konva';

const IDLE_BEFORE_WARNING_MS = 30000;   // How long the canvas waits before warning appears
const COUNTDOWN_SECONDS = 10;

export function attachAutoIdle(
    stage: Konva.Stage, 
    uiLayer: Konva.Layer, 
    getState: () => 'idle' | 'separated', 
    returnToIdle: () => void
) {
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
            uiLayer.batchDraw();
        }
    };

    // Called on any interaction: cancels warning and restarts the idle clock
    const resetIdleTimer = () => {
        clearTimers();
        removeOverlay();

        if (getState() !== 'separated') return;   // Only run the clock while separated

        idleTimeout = setTimeout(showWarning, IDLE_BEFORE_WARNING_MS);
    };

    const showWarning = () => {
        if (getState() !== 'separated') return;

        let secondsLeft = COUNTDOWN_SECONDS;
        const width = stage.width();
        const height = stage.height();

        overlay = new Konva.Group();

        const background = new Konva.Rect({
            width,
            height,
            fill: 'black',
            opacity: 0.6,
        });

        const text = new Konva.Text({
            width,
            height,
            text: `Returning to overview in ${secondsLeft}s\nTap anywhere to stay`,
            fontSize: 50,
            fontStyle: 'bold',
            fill: 'white',
            align: 'center',
            verticalAlign: 'middle',
        });

        overlay.add(background);
        overlay.add(text);
        uiLayer.add(overlay);
        overlay.moveToTop();
        uiLayer.batchDraw();

        overlay.on('click tap', (e) => {
            e.cancelBubble = true;
            resetIdleTimer();   // Tapping cancels the auto-return
        });

        countdownInterval = setInterval(() => {
            if (getState() !== 'separated') {
                clearTimers();
                removeOverlay();
                return;
            }

            secondsLeft--;
            if (secondsLeft <= 0) {
                clearTimers();
                removeOverlay();
                returnToIdle();
                return;
            }

            text.text(`Returning to overview in ${secondsLeft}s\nTap anywhere to stay`);
            uiLayer.batchDraw();
        }, 1000);
    };

    // Any interaction anywhere on the stage counts as activity
    stage.on('click tap wheel touchmove dragstart dragmove', () => {
        if (!overlay) resetIdleTimer();
    });

    return { resetIdleTimer, clearTimers, removeOverlay };
}