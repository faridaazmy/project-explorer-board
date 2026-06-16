// popup.ts
import Konva from 'konva';
import { createScrollableText } from './scrollableText';
import profileIcon from '$lib/assets/profile icon.png';
import { createBadge, type BadgeType } from './badge';

const popups: Konva.Group[] = [];


let activePopup: Konva.Group | null = null;

export type PopupData = {
    title: string;
    description: string;
    imageUrl: string;
    badgeType: BadgeType;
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

export function createPopup(x: number, y: number, layer: Konva.Layer, data: PopupData
) {


    //const WIDTH = 300;
    //const HEIGHT = 240;



    const group = new Konva.Group({
        x,
        y,
        draggable: true,
    });

    const rect = new Konva.Rect({
        width: 300,
        height: 240,
        fill: 'white',
        stroke: 'black',
        strokeWidth: 1,
        cornerRadius: 8,
        shadowBlur: 10,
        shadowOpacity: 0.2
    });
    const fontSize = getFontSize(data?.title ?? "Kein Titel", 280, 35, 15);
    const title = new Konva.Text({
        x: 9,
        y: 7,
        width: 280,
        text: data?.title ?? "Kein Titel, ein ganz langer text um zu schauen ob es funktioniert",
        fontSize: fontSize,
        fill: 'black',
        align: 'center',
        wrap: 'word'
    });



    const profileImg = new Image();
    profileImg.onload = () => {
        const profile = new Konva.Image({
            x: 5,
            y: 64,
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
        y: 66,
        //width: 280,
        text: data?.profile ?? "von frau blablabla",
        fontSize: 10,
        fill: 'black',
        align: 'center',
        wrap: 'word',
        textDecoration: 'underline'
    });


    /*const description = new Konva.Text({
        x: 5,
        y: 85,
        text: data?.description ?? "Keine Beschreibung ganz langer text um zu schauen ob es funktioniert damit ich das weiß hahahhaahahahahahahahahahahahahahahahahahahahahahahahahahahahhahahahaahahahahahahahhahhshshsshshshshshshshshhshshshshshshshshhshshshhhhhshshshshsh",
        fontSize: 11,
        fill: '#333',
        width: 150,
        wrap: 'word',
    });*/

    let imageNode: Konva.Image | null = null;
    const img = new Image();
    img.onload = () => {
        imageNode = new Konva.Image({
            x: 160,
            y: 85,
            width: 135,
            height: 135,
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

    closeBtn.on('click', () => {
        group.destroy();
        layer.draw();

        const index = popups.indexOf(group);
        if (index > -1) popups.splice(index, 1);
    });


    group.add(rect);
    group.add(title);
    group.add(profile);
    createBadge(group, layer, data?.badgeType ?? "individual", 8, 42);
    createScrollableText(group, layer, data?.description ?? "Keine Beschreibung kdjsfaklsdjflakjsdfölajsdklfjasdlkfjaösdklföasdlkfjkasdölfjksadöfjsladkfjlksdjflksdajflkjasdlkfjalksdjflksdajflksjdklfjasldfjlksdjflksadjflksjdlfjsdklfjalsdjflksadjflkjasdlkfjasldjflksdjfkasdjflksdjfklsdjflkasdjfljasdlkfjalsdkjflksadjflasdjflkasdjflkasdjfljsadlfjasldkjkjsdflkjasdlkjflksdjflksdjlkfjsdkljflksdjflksjdlfkjslkdjflskdjflksdjflkjsdlkfjlsdkjflksdjfklsjdlkfjsdlkfjlksdjflksdjflkjsdlfkjsdlkfjlkadsjflkasdjflkajdsflkajdslkfjalkdsjflksdjflkasdjflkj", 5, 85, 150, 140);
    if (imageNode) group.add(imageNode);
    group.add(closeCircle);
    group.add(closeBtn);

    layer.add(group);
    group.moveToTop();
    layer.draw();

    activePopup = group;
    popups.push(group);

    return group;
}
