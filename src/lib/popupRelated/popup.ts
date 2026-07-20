import profileIcon from '$lib/assets/profile icon.png';
import Konva from 'konva';
import { createBadge, type BadgeType } from './badge';
//import { createBadge } from './badge';
import { createTechBadges, type Badge_2_Type } from './badge_2';
//import { type Badge_2_Type } from './badge_2';
import { createScrollableText } from './scrollableText';
import { attachAutoClose } from '../timer/popupAutoClose';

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

    while (fontSize > 26) {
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
        width: 600,
        height: 450,
        fill: 'white',
        stroke: 'black',
        strokeWidth: 1,
        cornerRadius: 8,
        shadowBlur: 10,
        shadowOpacity: 0.2
    });

    const fontSize = getFontSize(data?.title ?? "No title", 428, 28, 40);

    const title = new Konva.Text({
        x: 40,
        y: 15,
        width: 530,
        text: data?.title ?? "No title",
        fontSize: fontSize,
        fill: 'black',
        align: 'center',
        wrap: 'word'
    });

    const rawProfile = (data?.profile ?? '').trim();
    const hasProfile = rawProfile.length > 0 && !/^\?+$/.test(rawProfile);

    let profile: Konva.Text | null = null;

    if (hasProfile) {
        const profileImg = new Image();
        profileImg.onload = () => {
            const profileIconImg = new Konva.Image({
                x: 10,
                y: 145,
                width: 20,
                height: 20,
                image: profileImg,
            });
            group.add(profileIconImg);
            layer.batchDraw();
        };
        profileImg.src = profileIcon;

        profile = new Konva.Text({
            x: 35,
            y: 146,
            width: 550,
            text: rawProfile,
            fontSize: 15,
            fill: 'black',
            align: 'left',
            wrap: 'word',
        });
    }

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


    const TARGET_W = 260;
    const TARGET_H = 260;
    const dpr = window.devicePixelRatio || 1;

    img.onload = () => {
        const scale = Math.max(TARGET_W / img.width, TARGET_H / img.height);
        const cropWidth = TARGET_W / scale;
        const cropHeight = TARGET_H / scale;
        const cropX = (img.width - cropWidth) / 2;
        const cropY = (img.height - cropHeight) / 2;

        imageNode = new Konva.Image({
            x: 320,
            y: 170,
            width: TARGET_W,
            height: TARGET_H,
            image: img,
            crop: { x: cropX, y: cropY, width: cropWidth, height: cropHeight },
        });

        group.add(imageNode);
        layer.batchDraw();
    };

    img.onerror = () => {
        console.error('Popup image failed to load:', img.src);
    };

    const fallbackSize = Math.round(Math.max(TARGET_W, TARGET_H) * dpr);
    img.src = data?.imageUrl ?? `https://picsum.photos/${fallbackSize}/${fallbackSize}`;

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
    if (profile) group.add(profile);

    createBadge(group, layer, data?.badgeType ?? "individual", 8, 110);
    createTechBadges(group, layer, data?.badge_2_Type ?? ["Other"], 105, 110);

    // Adjust description's starting y depending on whether the profile row is shown
    const descriptionY = hasProfile ? ((profile!.height()) + 80) : 69;
    createScrollableText(group, layer, data?.description ?? "No description", 4, descriptionY, 290, 290);

    if (imageNode) group.add(imageNode);
    group.add(closeCircle);
    group.add(closeBtn);

    layer.add(group);
    group.moveToTop();
    layer.batchDraw();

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
    layer.batchDraw();

    const index = popups.indexOf(group);
    if (index > -1) popups.splice(index, 1);
}
