import profileIcon from '$lib/assets/profile icon.png';
import Konva from 'konva';
import { createBadge, type BadgeType } from './badge';
//import { createBadge } from './badge';
import { createTechBadges, normalizeType, type Badge_2_Type } from './badge_2';
//import { type Badge_2_Type } from './badge_2';
import { createScrollableText } from './scrollableText';
import { attachAutoClose } from './popupAutoClose';

const popups: Konva.Group[] = [];

let activePopup: Konva.Group | null = null;

export type PopupData = {
    title: string;
    description: string;
    imageUrl: string;
    badgeType: BadgeType;
    badge_2_Type: Badge_2_Type[];
    profile: string;
}

export function getFontSize(text: string, maxWidth: number, maxHeight: number, maxFontSize: number): number {
    let fontSize = maxFontSize;

    while (fontSize > 8) {
        const testText = new Konva.Text({
            text,
            fontSize,
            width: maxWidth,
            wrap: 'word'
        });

        if (testText.height() <= maxHeight) break;
        fontSize--;
    }

    return fontSize;
}

export function createPopup(x: number, y: number, layer: Konva.Layer, data: PopupData) {
    //const WIDTH = 300;
    //const HEIGHT = 240;

    const group = new Konva.Group({
        x,
        y,
        draggable: true,
    });

    const rect = new Konva.Rect({
        width: 450,
        height: 300,
        fill: 'white',
        stroke: 'black',
        strokeWidth: 1,
        cornerRadius: 8,
        shadowBlur: 10,
        shadowOpacity: 0.2
    });

    const fontSize = getFontSize(data?.title ?? "No title", 428, 35, 18);

    const title = new Konva.Text({
        x: 13,
        y: 9,
        width: 420,
        text: data?.title ?? "No title",
        fontSize: fontSize,
        fill: 'black',
        align: 'center',
        wrap: 'word'
    });

    const profileImg = new Image();
    profileImg.onload = () => {
        const profile = new Konva.Image({
            x: 5,
            y: 69,
            width: 15,
            height: 15,
            image: profileImg,
        });
        group.add(profile);
        layer.draw();
    };
    profileImg.src = profileIcon;

    const profile = new Konva.Text({
        x: 27,
        y: 69,
        width: 300,
        text: data?.profile ?? "Unknown members",
        fontSize: 12,
        fill: 'black',
        align: 'left',
        wrap: 'word',
        // textDecoration: 'underline'
    });

    /*const description = new Konva.Text({
        x: 5,
        y: 85,
        text: data?.description ?? "No description",
        fontSize: 11,
        fill: '#333',
        width: 150,
        wrap: 'word',
    });*/

    let imageNode: Konva.Image | null = null;
    const img = new Image();
    img.onload = () => {
        imageNode = new Konva.Image({
            x: 240,
            y: 96,
            width: 190,
            height: 190,
            image: img,
        });
        group.add(imageNode);
        layer.draw();
    };
    img.src = data?.imageUrl ?? "https://picsum.photos/150/150";

    const closeCircle = new Konva.Circle({
        x: 4.5,
        y: 2.7,
        radius: 15,
        fill: '#cf3d3d',
        stroke: '#cf3d3d',
        strokeWidth: 0.5,
        opacity: 0.8,
    });

    const closeBtn = new Konva.Text({
        x: 0 - 2.8,
        y: -14,
        text: 'x',
        fontSize: 30,
        fill: '#413c3c',
        fontStyle: 'normal',
        cursor: 'pointer',
        opacity: 0.8,
    });

    closeBtn.on('click tap', () => {
        removePopup(group, layer);
    });

    group.add(rect);
    group.add(title);
    group.add(profile);

    createBadge(group, layer, data?.badgeType ?? "individual", 8, 45);
    createTechBadges(group, layer, data?.badge_2_Type ?? ["Other"], 82, 45);
    createScrollableText(group, layer, data?.description ?? "No description", 4, profile.height() + 80, 210, 190);
    if (imageNode) group.add(imageNode);
    group.add(closeCircle);
    group.add(closeBtn);

    layer.add(group);
    group.moveToTop();
    layer.draw();

    activePopup = group;
    popups.push(group);

    attachAutoClose(group, layer);

    return group;
}

export function closeAllPopups(layer: Konva.Layer) {
    popups.forEach(popup => popup.destroy());
    layer.batchDraw();
}

export function removePopup(group: Konva.Group, layer: Konva.Layer) {
    group.destroy();
    layer.draw();

    const index = popups.indexOf(group);
    if (index > -1) popups.splice(index, 1);
}
