/*// kleines Beispiel-Popup-Aufruf
// Hinweis: Import entfernt, damit die Datei ohne externes './popup' kompiliert.
// Erwartet ein beliebiges Layer-Objekt (any), damit keine Abhängigkeit zu Konva-Typen besteht.
function testPopup(layer: any) {
    // createPopup wird extern erwartet (z. B. global oder aus anderem Modul).
    // Dieser Test-Aufruf bleibt erhalten, damit die Funktionalität beim Vorhandensein von createPopup funktioniert.
    // @ts-ignore: createPopup kann extern definiert sein
    createPopup(100, 100, layer, {
        title: "Test-Dreieck",
        description: "Das ist ein Test-Text aus deiner Fake-DB. Alles funktioniert 🎉",
        imageUrl: "https://picsum.photos/300/300"
    });
}*/