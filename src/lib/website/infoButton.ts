import Konva from 'konva';

export type InfoButtonOptions = {
    x?: number;
    y?: number;
    radius?: number;
    title?: string;
    lines?: string[];
};

const DEFAULT_TITLE = 'About this page';

// Text inside the info button
const DEFAULT_LINES = [
    'Tap anywhere to start exploring.',
    'Tap further to open the grouped categories and to see the research projects',
    'To find out more about the project, simply tap on a triangle and more info will show up.',
    'You can move the pop-ups, drag its text with 2 fingers and close it with the "X" button.',
    'To close the grouped category, simply tap around the respective shape.',
    'To go back to the start, tap the screen with 3 fingers.',
    'This website was created for the Medieninforkatik Projekt SS26 by Farida Azmy, Pilar Crespo and Nicole Schmelzer :)'
];

let infoPanel: Konva.Group | null = null;


export function createInfoButton(
    layer: Konva.Layer,
    stage: Konva.Stage,
    options: InfoButtonOptions = {}
): Konva.Group {
    const {
        x = 0,
        y = 0,
        radius = 50,
        title = DEFAULT_TITLE,
        lines = DEFAULT_LINES,
    } = options;

    const button = new Konva.Group({
        x,
        y,
        listening: true,
    });

    const circle = new Konva.Circle({
        radius,
        fill: '#2b6cb0',
        stroke: '#1a4971',
        strokeWidth: 1,
        shadowBlur: 6,
        shadowOpacity: 0.25,
    });

    const icon = new Konva.Text({
        text: 'i',
        fontSize: radius * 1.4,
        fontStyle: 'bold',
        fontFamily: 'Georgia, serif',
        fill: 'white',
        width: radius * 2,
        height: radius * 2,
        align: 'center',
        verticalAlign: 'middle',
        offsetX: radius,
        offsetY: radius,
    });

    button.add(circle);
    button.add(icon);

    button.on('mouseenter', () => {
        stage.container().style.cursor = 'pointer';
        circle.fill('#3182ce');
        layer.batchDraw();
    });

    button.on('mouseleave', () => {
        stage.container().style.cursor = 'default';
        circle.fill('#2b6cb0');
        layer.batchDraw();
    });

    button.on('click tap', (e) => {
        e.cancelBubble = true;
        toggleInfoPanel(layer, stage, x, y, radius, title, lines);
    });

    layer.add(button);
    button.moveToTop();
    layer.batchDraw();

    return button;
}

function toggleInfoPanel(
    layer: Konva.Layer,
    stage: Konva.Stage,
    buttonX: number,
    buttonY: number,
    buttonRadius: number,
    title: string,
    lines: string[]
) {
    if (infoPanel) {
        infoPanel.destroy();
        infoPanel = null;
        layer.batchDraw();
        return;
    }

    const PANEL_WIDTH = 700;
    const PADDING = 16;
    const LINE_HEIGHT = 28;
    const TITLE_HEIGHT = 28;
    const PANEL_HEIGHT = TITLE_HEIGHT + lines.length * LINE_HEIGHT + PADDING * 24; //das muss dann aber geändert werden, damit height höher ist 


    let panelX = buttonX - PANEL_WIDTH + buttonRadius - 60;
    let panelY = buttonY + buttonRadius + 10;

    if (panelX < 0) panelX = buttonX - buttonRadius;
    if (panelX + PANEL_WIDTH > stage.width()) panelX = stage.width() - PANEL_WIDTH - 10;
    if (panelY + PANEL_HEIGHT > stage.height()) panelY = buttonY - buttonRadius - PANEL_HEIGHT - 10;

    const group = new Konva.Group({
        x: panelX,
        y: panelY,
    });

    const rect = new Konva.Rect({
        width: PANEL_WIDTH,
        height: PANEL_HEIGHT,
        fill: 'white',
        stroke: '#cbd5e0',
        strokeWidth: 1,
        cornerRadius: 8,
        shadowBlur: 12,
        shadowOpacity: 0.25,
    });

    const titleText = new Konva.Text({
        x: PADDING,
        y: PADDING,
        width: PANEL_WIDTH - PADDING * 2,
        text: title,
        fontSize: 32,
        fontStyle: 'bold',
        fill: '#1a202c',
    });

    const bodyText = new Konva.Text({
        x: PADDING,
        y: PADDING + TITLE_HEIGHT + 15,
        width: PANEL_WIDTH - PADDING * 2,
        text: lines.map((line) => `• ${line}`).join('\n'),
        fontSize: 27,
        lineHeight: 1.5,
        fill: '#2d3748',
        wrap: 'word',
    });

    const closeBtn = new Konva.Text({
        x: PANEL_WIDTH - 50,
        y: 6,
        text: '×',
        fontSize: 50,
        fill: '#718096',
        cursor: 'pointer',
    });

    closeBtn.on('click tap', () => {
        closeInfoPanel(layer);
    });

    group.add(rect);
    group.add(titleText);
    group.add(bodyText);
    group.add(closeBtn);

    layer.add(group);
    group.moveToTop();
    layer.batchDraw();

    infoPanel = group;
}

export function closeInfoPanel(layer: Konva.Layer) {
    if (infoPanel) {
        infoPanel.destroy();
        infoPanel = null;
        layer.batchDraw
    }
}