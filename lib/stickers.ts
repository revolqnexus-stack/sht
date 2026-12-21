// Stickers in use, from public/stickers (extracted by scripts/extract-stickers.py). Width and height in px.
export const stickers = {
  books: { src: "/stickers/books.webp", width: 877, height: 876 },
  envelope: { src: "/stickers/envelope.webp", width: 392, height: 377 },
  "fountain-pen": {
    src: "/stickers/fountain-pen.webp",
    width: 376,
    height: 545,
  },
  globe: { src: "/stickers/globe.webp", width: 268, height: 329 },
  "hand-pencil": { src: "/stickers/hand-pencil.webp", width: 448, height: 393 },
  handshake: { src: "/stickers/handshake.webp", width: 308, height: 203 },
  hourglass: { src: "/stickers/hourglass.webp", width: 518, height: 880 },
  magnifier: { src: "/stickers/magnifier.webp", width: 233, height: 378 },
  "megaphone-bolt": {
    src: "/stickers/megaphone-bolt.webp",
    width: 450,
    height: 401,
  },
  "note-clip": { src: "/stickers/note-clip.webp", width: 341, height: 361 },
  "note-grid": { src: "/stickers/note-grid.webp", width: 315, height: 317 },
  "note-kraft": { src: "/stickers/note-kraft.webp", width: 325, height: 298 },
  "note-lined": { src: "/stickers/note-lined.webp", width: 341, height: 288 },
  "paper-held": { src: "/stickers/paper-held.webp", width: 773, height: 900 },
  "phone-hands": { src: "/stickers/phone-hands.webp", width: 508, height: 455 },
  polaroid: { src: "/stickers/polaroid.webp", width: 615, height: 900 },
  pushpin: { src: "/stickers/pushpin.webp", width: 139, height: 262 },
  trophy: { src: "/stickers/trophy.webp", width: 237, height: 306 },
  "typewriter-paper": {
    src: "/stickers/typewriter-paper.webp",
    width: 638,
    height: 900,
  },
  typewriter: { src: "/stickers/typewriter.webp", width: 307, height: 276 },
  vinyl: { src: "/stickers/vinyl.webp", width: 900, height: 899 },
  "wall-clock": { src: "/stickers/wall-clock.webp", width: 378, height: 376 },
  "wax-seal": { src: "/stickers/wax-seal.webp", width: 894, height: 900 },
} as const;

export type StickerName = keyof typeof stickers;
