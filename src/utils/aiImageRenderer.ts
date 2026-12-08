export interface AiVisualDesign {
  title: string;
  subtitle: string;
  badge: string;
  footerTag: string;
  palette: {
    bgStart: string;
    bgEnd: string;
    accent: string;
    accentSoft: string;
    textColor: string;
  };
  svgElements: string;
  width: number;
  height: number;
  aspectRatio: '16:9' | '1:1' | '4:3';
  style: string;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  if (words.length === 0 || !words[0]) return [];
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function renderAiDesignToDataUrl(
  design: AiVisualDesign,
  format: 'image/jpeg' | 'image/png' = 'image/jpeg'
): Promise<string> {
  const canvas = document.createElement('canvas');
  const scale = format === 'image/png' ? 1 : 0.8;
  const w = Math.round(design.width * scale);
  const h = Math.round(design.height * scale);
  canvas.width = w;
  canvas.height = h;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // 1. Paint base gradient background
  const bgStart = design.palette?.bgStart || '#0d153e';
  const bgEnd = design.palette?.bgEnd || '#831843';
  const accent = design.palette?.accent || '#f472b6';
  const textColor = design.palette?.textColor || '#ffffff';

  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, bgStart);
  bgGrad.addColorStop(1, bgEnd);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Render AI-generated SVG artwork onto canvas
  const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${design.width} ${design.height}" width="${w}" height="${h}">${design.svgElements || ''}</svg>`;
  const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    await new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, w, h);
        resolve();
      };
      img.onerror = () => {
        resolve();
      };
      img.src = svgUrl;
    });
  } finally {
    URL.revokeObjectURL(svgUrl);
  }

  // 3. Left/Bottom contrast scrim so overlaid typography is always legible
  const scrim = ctx.createLinearGradient(0, 0, w * 0.85, h);
  scrim.addColorStop(0, 'rgba(6, 11, 36, 0.78)');
  scrim.addColorStop(0.55, 'rgba(6, 11, 36, 0.42)');
  scrim.addColorStop(1, 'rgba(6, 11, 36, 0.12)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, w, h);

  // 4. Glassmorphic content frame accent border
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = Math.max(2, Math.round(w * 0.003));
  drawRoundedRect(ctx, w * 0.03, h * 0.04, w * 0.94, h * 0.92, 24 * scale);
  ctx.stroke();

  const padX = Math.round(w * 0.07);
  const maxTextW = Math.round(w * 0.68);

  // 5. Top Badge Pill
  const badgeText = (design.badge || 'AKSHAYA JANA SAHAYA').toUpperCase();
  ctx.font = `800 ${Math.round(20 * scale)}px "Plus Jakarta Sans", "Noto Sans Malayalam", "Noto Sans Devanagari", sans-serif`;
  const badgeMetrics = ctx.measureText(badgeText);
  const badgeW = Math.min(maxTextW, badgeMetrics.width + 36 * scale);
  const badgeH = 40 * scale;
  const badgeY = Math.round(h * 0.1);

  ctx.fillStyle = accent;
  drawRoundedRect(ctx, padX, badgeY, badgeW, badgeH, 12 * scale);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, padX + 18 * scale, badgeY + badgeH / 2, badgeW - 36 * scale);

  // 6. Main Headline
  const titleFontSize = Math.round((design.aspectRatio === '1:1' ? 54 : 52) * scale);
  ctx.font = `800 ${titleFontSize}px "Plus Jakarta Sans", "Noto Sans Malayalam", "Noto Sans Devanagari", sans-serif`;
  ctx.fillStyle = textColor;
  ctx.textBaseline = 'top';

  const titleLines = wrapLines(ctx, design.title || 'Akshaya Community Poster', maxTextW, 3);
  let cursorY = badgeY + badgeH + Math.round(28 * scale);
  const lineH = Math.round(titleFontSize * 1.24);

  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 12 * scale;
  for (const line of titleLines) {
    ctx.fillText(line, padX, cursorY);
    cursorY += lineH;
  }
  ctx.shadowBlur = 0;

  // 7. Subtitle
  if (design.subtitle) {
    const subFontSize = Math.round(25 * scale);
    ctx.font = `600 ${subFontSize}px "Manrope", "Noto Sans Malayalam", "Noto Sans Devanagari", sans-serif`;
    ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
    cursorY += Math.round(14 * scale);
    const subLines = wrapLines(ctx, design.subtitle, maxTextW, 3);
    const subLineH = Math.round(subFontSize * 1.38);
    for (const sLine of subLines) {
      ctx.fillText(sLine, padX, cursorY);
      cursorY += subLineH;
    }
  }

  // 8. Footer Strip
  const footerY = Math.round(h * 0.84);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  drawRoundedRect(ctx, padX, footerY, w - padX * 2, 46 * scale, 14 * scale);
  ctx.fill();

  ctx.font = `700 ${Math.round(19 * scale)}px "Plus Jakarta Sans", "Noto Sans Malayalam", sans-serif`;
  ctx.fillStyle = '#fbcfe8';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    design.footerTag || 'People Link · Akshaya Hastham Public Portal',
    padX + 18 * scale,
    footerY + 23 * scale,
    w - padX * 2 - 36 * scale
  );

  return format === 'image/png'
    ? canvas.toDataURL('image/png')
    : canvas.toDataURL('image/jpeg', 0.88);
}
