import {
  CARD_PALETTES,
  CATALOG,
  type CatalogItem,
} from '@/data/catalog';

const PI = Math.PI;

function drawServiceIcon(
  ctx: CanvasRenderingContext2D,
  index: number,
  cx: number,
  cy: number,
  r: number,
  fg: string,
  bg: string
) {
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, 2 * PI);
  ctx.fill();

  ctx.strokeStyle = bg;
  ctx.fillStyle = bg;
  ctx.lineWidth = r * 0.1;
  ctx.lineCap = 'round';
  const a = r * 0.5;

  const roundBox = (u: number, v: number, w: number, h: number, rad: number) => {
    ctx.beginPath();
    ctx.roundRect(cx + u * a, cy + v * a, w * a, h * a, rad * a);
    ctx.stroke();
  };
  const line = (x1: number, y1: number, x2: number, y2: number) => {
    ctx.beginPath();
    ctx.moveTo(cx + x1 * a, cy + y1 * a);
    ctx.lineTo(cx + x2 * a, cy + y2 * a);
    ctx.stroke();
  };
  const circle = (u: number, v: number, rad: number) => {
    ctx.beginPath();
    ctx.arc(cx + u * a, cy + v * a, rad * a, 0, 2 * PI);
  };

  if (index === 0) {
    [
      [-1, 0.2, 0.4, 0.8],
      [-0.3, -0.3, 0.4, 1.3],
      [0.4, -0.8, 0.4, 1.8],
    ].forEach(([u, v, w, h]) => {
      ctx.fillRect(cx + u * a, cy + v * a, w * a, h * a);
    });
  } else if (index === 1) {
    roundBox(-0.6, -1, 1.2, 2, 0.2);
    ctx.fillRect(cx - 0.1 * a, cy + 0.6 * a, 0.2 * a, 0.2 * a);
  } else if (index === 2) {
    roundBox(-1, -0.8, 2, 1.6, 0.15);
    line(-1, -0.3, 1, -0.3);
  } else if (index === 3) {
    circle(0, -0.2, 0.7);
    ctx.stroke();
    ctx.fillRect(cx - 0.35 * a, cy + 0.7 * a, 0.7 * a, 0.25 * a);
  } else if (index === 4) {
    roundBox(-0.9, -0.6, 1.8, 1.4, 0.3);
    circle(-0.4, 0.1, 0.15);
    ctx.fill();
    circle(0.4, 0.1, 0.15);
    ctx.fill();
    line(0, -0.6, 0, -1);
  } else if (index === 5) {
    circle(0, 0, 0.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, 0.4 * a, 0.9 * a, 0, 0, 2 * PI);
    ctx.stroke();
    line(-0.9, 0, 0.9, 0);
  } else if (index === 6) {
    roundBox(-1, -0.7, 2, 1.4, 0.3);
    ctx.beginPath();
    ctx.moveTo(cx - 0.3 * a, cy - 0.35 * a);
    ctx.lineTo(cx + 0.4 * a, cy);
    ctx.lineTo(cx - 0.3 * a, cy + 0.35 * a);
    ctx.fill();
  } else {
    ctx.font = `600 ${r * 1.1}px Montserrat, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('+', cx, cy + r * 0.38);
    ctx.textAlign = 'left';
  }
}

export function renderPortraitCardCanvas(
  item: CatalogItem,
  index: number,
  w = 480,
  h = 646,
  hideCta = false
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const [bg, fg] = CARD_PALETTES[index % CARD_PALETTES.length];
  const s = w / 512;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 4 * s;
  ctx.strokeRect(4 * s, 4 * s, w - 8 * s, h - 8 * s);

  ctx.fillStyle = '#F3C64E';
  ctx.fillRect(36 * s, h - 46 * s, w - 72 * s, 5 * s);

  ctx.fillStyle = fg;
  ctx.font = `500 ${26 * s}px "DM Mono", monospace`;
  ctx.fillText(item.num, 36 * s, 60 * s);

  ctx.textAlign = 'right';
  ctx.font = `400 ${15 * s}px "DM Mono", monospace`;
  ctx.fillText('RAINBOW MEDIA TECH', w - 36 * s, 58 * s);
  ctx.textAlign = 'left';

  drawServiceIcon(ctx, index, w / 2, 150 * s, 50 * s, fg, bg);

  ctx.fillStyle = fg;
  const words = item.title.toUpperCase().split(' ');
  let size = 78 * s;
  const setTitleFont = () => {
    ctx.font = `600 ${size}px Montserrat, sans-serif`;
  };
  setTitleFont();
  while (Math.max(...words.map((word) => ctx.measureText(word).width)) > w - 72 * s) {
    size -= 3;
    setTitleFont();
  }
  words.forEach((word, j) => {
    ctx.fillText(word, 36 * s, 236 * s + size * 0.95 * (j + 1));
  });

  let y = 236 * s + size * 0.95 * words.length + 32 * s;
  let body = item.paragraphs.join(' ').replace(/\s+/g, ' ').trim();
  if (body.length > 110) {
    body = body.slice(0, 107).trim() + '…';
  }

  ctx.font = `400 ${21 * s}px Montserrat, sans-serif`;
  let line = '';
  let lineCount = 0;
  for (const word of body.split(' ')) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > w - 72 * s && line) {
      ctx.fillText(line, 36 * s, y);
      y += 26 * s;
      line = word;
      lineCount += 1;
      if (lineCount >= 3) break;
    } else {
      line = candidate;
    }
  }
  if (lineCount < 3 && line) {
    ctx.fillText(line, 36 * s, y);
  }

  if (words.length < 3) {
    y += 30 * s;
    ctx.font = `400 ${15 * s}px "DM Mono", monospace`;
    item.bullets.slice(0, 2).forEach((b) => {
      const label = b.length > 34 ? `${b.slice(0, 33)}…` : b;
      ctx.fillText(`+ ${label}`, 36 * s, y);
      y += 24 * s;
    });
  }

  if (!hideCta) {
    ctx.font = `500 ${17 * s}px "DM Mono", monospace`;
    ctx.fillText('CLICK TO OPEN  →', 36 * s, h - 62 * s);
  }

  return canvas;
}

/** Compact gallery artwork: service name only; the clicked detail view is rendered separately. */
export function renderGalleryBoardCanvas(
  item: CatalogItem,
  index: number,
  w = 480,
  h = 646
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const [bg, fg] = CARD_PALETTES[index % CARD_PALETTES.length];
  const s = w / 512;
  const inset = 12 * s;
  const textWidth = w - 88 * s;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 4 * s;
  ctx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);

  const titleLines: string[] = [];
  let size = 64 * s;
  const wrapTitle = () => {
    ctx.font = `600 ${size}px Montserrat, sans-serif`;
    titleLines.length = 0;
    let line = '';
    for (const word of item.title.split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width > textWidth && line) {
        titleLines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    }
    if (line) titleLines.push(line);
  };

  wrapTitle();
  while (
    (titleLines.length > 3 || titleLines.some((line) => ctx.measureText(line).width > textWidth)) &&
    size > 38 * s
  ) {
    size -= 2 * s;
    wrapTitle();
  }

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${size}px Montserrat, sans-serif`;
  const lineHeight = size * 1.16;
  const startY = h / 2 - ((titleLines.length - 1) * lineHeight) / 2;
  titleLines.forEach((line, lineIndex) => {
    ctx.fillText(line, w / 2, startY + lineIndex * lineHeight, textWidth);
  });

  return canvas;
}

export function renderSquareCardCanvas(
  item: CatalogItem,
  index: number,
  w = 512,
  h = 512
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const [bg, fg] = CARD_PALETTES[index % CARD_PALETTES.length];
  const s = w / 512;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 4 * s;
  ctx.strokeRect(4 * s, 4 * s, w - 8 * s, h - 8 * s);

  ctx.fillStyle = '#F3C64E';
  ctx.fillRect(36 * s, 91 * s, w - 72 * s, 5 * s);

  ctx.fillStyle = fg;
  ctx.font = `500 ${28 * s}px "DM Mono", monospace`;
  ctx.fillText(item.num, 36 * s, 64 * s);

  ctx.textAlign = 'right';
  ctx.font = `400 ${17 * s}px "DM Mono", monospace`;
  ctx.fillText('RAINBOW MEDIA TECH', w - 36 * s, 62 * s);
  ctx.textAlign = 'left';

  const words = item.title.toUpperCase().split(' ');
  let size = 72 * s;
  let titleLines: string[] = [];
  const wrapTitle = () => {
    ctx.font = `600 ${size}px Montserrat, sans-serif`;
    titleLines = [];
    let line = '';
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width > w - 72 * s && line) {
        titleLines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    }
    if (line) titleLines.push(line);
  };
  wrapTitle();
  while (
    (titleLines.length > 4 || Math.max(...words.map((word) => ctx.measureText(word).width)) > w - 72 * s) &&
    size > 48 * s
  ) {
    size -= 2 * s;
    wrapTitle();
  }
  const lineHeight = size * 1.12;
  titleLines.forEach((line, j) => {
    ctx.fillText(line, 36 * s, 166 * s + lineHeight * (j + 1));
  });

  return canvas;
}

export function renderPlaqueCanvas(item: CatalogItem): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 260;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = '#09234A';
  ctx.font = '600 46px Montserrat, sans-serif';
  ctx.fillText(item.title, 30, 82);

  ctx.font = '400 34px Montserrat, sans-serif';
  ctx.fillText(item.category === 'service' ? 'Service' : 'Company', 30, 142);

  ctx.globalAlpha = 0.7;
  ctx.font = '400 28px "DM Mono", monospace';
  ctx.fillText(`${item.num} · RAINBOW MEDIA TECH`, 30, 208);

  return canvas;
}

export function generateAllThumbnails(): {
  galleryThumbs: string[];
  detailCards: string[];
} {
  const galleryThumbs: string[] = [];
  const detailCards: string[] = [];
  CATALOG.forEach((item, idx) => {
    galleryThumbs.push(renderPortraitCardCanvas(item, idx, 480, 646, false).toDataURL('image/jpeg', 0.88));
    detailCards.push(renderPortraitCardCanvas(item, idx, 480, 646, true).toDataURL('image/jpeg', 0.88));
  });
  return { galleryThumbs, detailCards };
}
