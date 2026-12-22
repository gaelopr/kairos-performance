import type { KairoAuraId, KairoHatId, KairoSkinId } from '../../types/domain.ts';
import { getWeeklyShareTheme, type ShareAspect, type WeeklyThemeId } from './weeklyShare.ts';

export interface StoryShareCardPayload {
  dateIso: string;
  headline: string;
  title: string;
  streakDays: number;
  streakSuffix: string;
  caloriesLabel: string;
  caloriesValue: string;
  proteinLabel: string;
  proteinValue: string;
  workoutLabel: string;
  workoutValue: string;
  tasksLabel: string;
  tasksValue: string;
  username?: string | null;
  invitePrompt: string;
  inviteUrl: string;
}

export interface WeeklyVisualSharePayload {
  aspect: ShareAspect;
  themeId: WeeklyThemeId;
  headline: string;
  title: string;
  dateRangeLabel: string;
  streakDays: number;
  streakLabel: string;
  activeDaysCount: number;
  activeDaysLabel: string;
  overallPct: number;
  overallLabel: string;
  pillars: Array<{
    label: string;
    pct: number;
    color: string;
  }>;
  metrics: Array<{
    label: string;
    value: string;
    accent?: string;
  }>;
  days: Array<{
    label: string;
    active: boolean;
    frozen: boolean;
  }>;
  kairo: {
    skinId: KairoSkinId;
    hatId: KairoHatId;
    auraId: KairoAuraId;
    levelLabel: string;
  };
  username?: string | null;
  invitePrompt: string;
  inviteUrl: string;
}

const SKIN_CANVAS_COLORS: Record<
  KairoSkinId,
  { bodyTop: string; bodyBottom: string; wingEdge: string; belly: string }
> = {
  classic_emerald: { bodyTop: '#169674', bodyBottom: '#084D3B', wingEdge: '#6EE7B7', belly: '#FAF8F4' },
  forest_fern: { bodyTop: '#22C55E', bodyBottom: '#14532D', wingEdge: '#BEF264', belly: '#F7FBF3' },
  obsidian_gold: { bodyTop: '#333948', bodyBottom: '#101219', wingEdge: '#FBBF24', belly: '#FAF6ED' },
  arctic_frost: { bodyTop: '#38BDF8', bodyBottom: '#075985', wingEdge: '#E0F2FE', belly: '#FFFFFF' },
  solar_amber: { bodyTop: '#F97316', bodyBottom: '#7C2D12', wingEdge: '#FDE047', belly: '#FFF8F0' },
  sakura_dawn: { bodyTop: '#EC4899', bodyBottom: '#831843', wingEdge: '#FBCFE8', belly: '#FFF7FA' },
  tropical_macaw: { bodyTop: '#14B8A6', bodyBottom: '#115E59', wingEdge: '#FACC15', belly: '#FFFDF5' },
  celestial_indigo: { bodyTop: '#6366F1', bodyBottom: '#312E81', wingEdge: '#DDD6FE', belly: '#FAF9FF' },
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function loadImageWithFallback(url: string): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    let settled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(null);
      }
    }, 3500);

    img.onload = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        resolve(img);
      }
    };
    img.onerror = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        resolve(null);
      }
    };
    img.src = url;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number
) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const targetRatio = width / height;
  let drawW = width;
  let drawH = height;
  let dx = 0;
  let dy = 0;

  if (imgRatio > targetRatio) {
    drawH = height;
    drawW = height * imgRatio;
    dx = (width - drawW) / 2;
  } else {
    drawW = width;
    drawH = width / Math.max(0.01, imgRatio);
    dy = (height - drawH) / 2;
  }
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

function drawCanvasKairoEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  skinId: KairoSkinId,
  hatId: KairoHatId,
  auraId: KairoAuraId,
  phase: number
) {
  const colors = SKIN_CANVAS_COLORS[skinId] ?? SKIN_CANVAS_COLORS.classic_emerald;
  const bobY = Math.sin(phase * Math.PI * 2) * (radius * 0.06);
  const flapAngle = Math.sin(phase * Math.PI * 4) * 0.14;

  ctx.save();
  ctx.translate(cx, cy + bobY);

  // Aura Halo
  if (auraId !== 'none') {
    const auraColor =
      auraId === 'flame_halo'
        ? '#F59E0B'
        : auraId === 'petal_breeze'
          ? '#F472B6'
          : auraId === 'cosmic_rings' || auraId === 'aurora_veil'
            ? '#818CF8'
            : '#2CC295';
    ctx.save();
    ctx.strokeStyle = auraColor;
    ctx.globalAlpha = 0.65 + 0.25 * Math.sin(phase * Math.PI * 2);
    ctx.lineWidth = Math.max(2, radius * 0.06);
    ctx.setLineDash(auraId === 'cosmic_rings' ? [8, 8] : [22, 10]);
    ctx.rotate(phase * Math.PI * 2);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Medallion frame
  ctx.fillStyle = 'rgba(13, 22, 24, 0.85)';
  ctx.strokeStyle = colors.wingEdge;
  ctx.lineWidth = Math.max(2, radius * 0.05);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const scale = radius / 42;
  ctx.scale(scale, scale);

  // Wings (articulated)
  for (const dir of [-1, 1] as const) {
    ctx.save();
    ctx.translate(dir * 18, -1);
    ctx.rotate(dir * flapAngle);
    ctx.fillStyle = colors.bodyBottom;
    ctx.beginPath();
    ctx.ellipse(dir * 3, 7, 6.5, 13, dir * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body + Ear tufts
  const bodyGrad = ctx.createLinearGradient(0, -26, 0, 25);
  bodyGrad.addColorStop(0, colors.bodyTop);
  bodyGrad.addColorStop(1, colors.bodyBottom);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-18, -12);
  ctx.quadraticCurveTo(-19, -27, -12, -25);
  ctx.quadraticCurveTo(-7, -21, 0, -21);
  ctx.quadraticCurveTo(7, -21, 12, -25);
  ctx.quadraticCurveTo(19, -27, 18, -12);
  ctx.bezierCurveTo(22, 4, 17, 25, 0, 25);
  ctx.bezierCurveTo(-17, 25, -22, 4, -18, -12);
  ctx.closePath();
  ctx.fill();

  // Ivory facial & belly mask
  ctx.fillStyle = colors.belly;
  ctx.beginPath();
  ctx.ellipse(0, 6, 13, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-7, -4, 8, 0, Math.PI * 2);
  ctx.arc(7, -4, 8, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = '#151921';
  ctx.beginPath();
  ctx.arc(-8, -4, 4, 0, Math.PI * 2);
  ctx.arc(8, -4, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-6.7, -5.5, 1.4, 0, Math.PI * 2);
  ctx.arc(9.3, -5.5, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Golden beak
  ctx.fillStyle = '#FBBF24';
  ctx.beginPath();
  ctx.moveTo(-3.2, -0.5);
  ctx.lineTo(3.2, -0.5);
  ctx.lineTo(0, 5.5);
  ctx.closePath();
  ctx.fill();

  // Optional hat silhouette
  if (hatId === 'royal_crown' || hatId === 'laurel') {
    ctx.fillStyle = '#FCD34D';
    ctx.beginPath();
    ctx.moveTo(-11, -20);
    ctx.lineTo(-8, -31);
    ctx.lineTo(0, -25);
    ctx.lineTo(8, -31);
    ctx.lineTo(11, -20);
    ctx.closePath();
    ctx.fill();
  } else if (hatId === 'sprout' || hatId === 'flower_crown') {
    ctx.strokeStyle = '#15803D';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -19);
    ctx.lineTo(0, -29);
    ctx.stroke();
    ctx.fillStyle = hatId === 'flower_crown' ? '#F472B6' : '#4ADE80';
    ctx.beginPath();
    ctx.ellipse(-5, -28, 5, 2.8, -0.35, 0, Math.PI * 2);
    ctx.ellipse(5, -28, 5, 2.8, 0.35, 0, Math.PI * 2);
    ctx.fill();
  } else if (hatId === 'wizard') {
    ctx.fillStyle = '#312E81';
    ctx.beginPath();
    ctx.moveTo(-12, -20);
    ctx.lineTo(0, -37);
    ctx.lineTo(12, -20);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function drawNatureParticlesFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  themeId: WeeklyThemeId,
  phase: number
) {
  const isSakura = themeId === 'sakura_twilight';
  const isAurora = themeId === 'aurora_ridge';
  const leafColor = isSakura ? '#F9A8D4' : isAurora ? '#6EE7B7' : '#86EFAC';
  const fireflyColor = isAurora ? '#A78BFA' : '#FDE047';

  // Seamless periodic drifting botanical leaves / petals (period = 1)
  const leafCount = 14;
  for (let i = 0; i < leafCount; i++) {
    const seed = i * 1.37;
    const progress = (phase + i / leafCount) % 1;
    const x =
      ((i * 0.19 + progress * 0.45) % 1.15) * width -
      width * 0.08 +
      Math.sin(progress * Math.PI * 2 + seed) * (width * 0.045);
    const y = progress * (height + 80) - 40;
    const angle = progress * Math.PI * 4 + seed;
    const size = width * (isSakura ? 0.0085 : 0.01);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = 0.42 * Math.sin(progress * Math.PI);
    ctx.fillStyle = i % 3 === 0 ? '#FDE68A' : leafColor;
    ctx.beginPath();
    ctx.moveTo(-size, 0);
    ctx.quadraticCurveTo(0, -size * 0.85, size, 0);
    ctx.quadraticCurveTo(0, size * 0.85, -size, 0);
    ctx.fill();
    ctx.restore();
  }

  // Seamless periodic glowing fireflies
  const fireflyCount = 12;
  for (let i = 0; i < fireflyCount; i++) {
    const seed = i * 2.13;
    const bx = ((i * 0.27 + 0.11) % 0.86 + 0.07) * width;
    const by = ((i * 0.31 + 0.14) % 0.82 + 0.09) * height;
    const angle = phase * Math.PI * 2 + seed;
    const fx = bx + Math.sin(angle) * (width * 0.035);
    const fy = by + Math.cos(angle * 2) * (height * 0.022);
    const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(phase * Math.PI * 4 + seed));

    const haloR = width * 0.024 * (0.8 + pulse * 0.5);
    const grad = ctx.createRadialGradient(fx, fy, 0, fx, fy, haloR);
    grad.addColorStop(0, fireflyColor);
    grad.addColorStop(1, 'rgba(0,0,0,0)');

    ctx.save();
    ctx.globalAlpha = pulse * 0.82;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(fx, fy, haloR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.arc(fx, fy, Math.max(2, width * 0.0032), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawWeeklyShareFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  payload: WeeklyVisualSharePayload,
  bgImage: HTMLImageElement | null,
  animProgress: number,
  loopPhase: number
) {
  const theme = getWeeklyShareTheme(payload.themeId);
  const isPost = payload.aspect === 'post';

  // 1. Scenic Nature Picture Background or Fallback Gradient
  if (bgImage) {
    drawCoverImage(ctx, bgImage, width, height);
  } else {
    const bgGrad = ctx.createLinearGradient(0, 0, width * 0.6, height);
    bgGrad.addColorStop(0, theme.canvasGradStops[0]);
    bgGrad.addColorStop(0.55, theme.canvasGradStops[1]);
    bgGrad.addColorStop(1, theme.canvasGradStops[2]);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);
  }

  // High-contrast atmospheric scrim (>= 7:1 text contrast over vivid artwork)
  const scrim = ctx.createLinearGradient(0, 0, 0, height);
  scrim.addColorStop(0, 'rgba(7, 11, 18, 0.72)');
  scrim.addColorStop(0.4, 'rgba(7, 11, 18, 0.48)');
  scrim.addColorStop(0.75, 'rgba(7, 11, 18, 0.74)');
  scrim.addColorStop(1, 'rgba(7, 11, 18, 0.92)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient botanical particles + fireflies
  drawNatureParticlesFrame(ctx, width, height, payload.themeId, loopPhase);

  const pad = Math.round(width * 0.078);
  const innerW = width - pad * 2;
  const s = width / 1080; // base scale factor

  // 2. Top Editorial Header
  ctx.fillStyle = theme.accentHex;
  ctx.font = `700 ${Math.round(25 * s)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText(payload.headline.toUpperCase(), pad, Math.round((isPost ? 84 : 112) * s));

  ctx.fillStyle = '#E2E8F0';
  ctx.font = `600 ${Math.round(25 * s)}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'right';
  ctx.fillText(payload.dateRangeLabel, width - pad, Math.round((isPost ? 84 : 112) * s));
  ctx.textAlign = 'left';

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${Math.round((isPost ? 64 : 78) * s)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText('KAIRÓS', pad, Math.round((isPost ? 156 : 204) * s));

  ctx.fillStyle = '#CBD5E1';
  ctx.font = `500 ${Math.round((isPost ? 28 : 34) * s)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(payload.title, pad, Math.round((isPost ? 196 : 254) * s));

  // Stylized Kairo Companion Badge in upper right
  drawCanvasKairoEmblem(
    ctx,
    width - pad - Math.round((isPost ? 56 : 74) * s),
    Math.round((isPost ? 168 : 210) * s),
    Math.round((isPost ? 52 : 66) * s),
    payload.kairo.skinId,
    payload.kairo.hatId,
    payload.kairo.auraId,
    loopPhase
  );

  ctx.fillStyle = theme.secondaryHex;
  ctx.font = `600 ${Math.round(21 * s)}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(
    payload.kairo.levelLabel,
    width - pad - Math.round((isPost ? 56 : 74) * s),
    Math.round((isPost ? 242 : 300) * s)
  );
  ctx.textAlign = 'left';

  // 3. Hero Progress Card (3-Pillar Arcs + Streak + 7-Day Row)
  const heroY = Math.round((isPost ? 270 : 350) * s);
  const heroH = Math.round((isPost ? 340 : 470) * s);
  drawRoundedRect(ctx, pad, heroY, innerW, heroH, Math.round(34 * s));
  ctx.fillStyle = 'rgba(11, 16, 26, 0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = Math.max(1.5, 2.5 * s);
  ctx.stroke();

  // Animated 3-Pillar Arc Ring inside Hero Card
  const ringR = Math.round((isPost ? 90 : 122) * s);
  const ringCx = pad + Math.round((isPost ? 148 : 196) * s);
  const ringCy = heroY + Math.round((isPost ? 140 : 185) * s);
  const ringStroke = Math.round((isPost ? 16 : 20) * s);
  const sectorRad = (104 * Math.PI) / 180;
  const sweepFactor = Math.min(1, animProgress);

  payload.pillars.slice(0, 3).forEach((pillar, idx) => {
    const startAngle = ((-82 + idx * 120) * Math.PI) / 180;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = ringStroke;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(ringCx, ringCy, ringR, startAngle, startAngle + sectorRad);
    ctx.stroke();

    const pct = Math.max(0, Math.min(100, pillar.pct)) * sweepFactor;
    if (pct > 0.5) {
      ctx.strokeStyle = pillar.color;
      ctx.beginPath();
      ctx.arc(ringCx, ringCy, ringR, startAngle, startAngle + (pct / 100) * sectorRad);
      ctx.stroke();
    }
  });

  // Ring Center KPI
  const shownPct = Math.round(payload.overallPct * sweepFactor);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${Math.round((isPost ? 48 : 66) * s)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(`${shownPct}%`, ringCx, ringCy + Math.round(14 * s));

  ctx.fillStyle = '#94A3B8';
  ctx.font = `600 ${Math.round((isPost ? 18 : 22) * s)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(payload.overallLabel, ringCx, ringCy + Math.round((isPost ? 42 : 52) * s));
  ctx.textAlign = 'left';

  // Right side of Hero: Streak & Pillar Breakdown
  const rightX = ringCx + ringR + Math.round((isPost ? 48 : 64) * s);
  const streakNum = Math.round(payload.streakDays);
  ctx.fillStyle = theme.secondaryHex;
  ctx.font = `800 ${Math.round((isPost ? 52 : 70) * s)}px "JetBrains Mono", monospace`;
  ctx.fillText(`${streakNum}d`, rightX, heroY + Math.round((isPost ? 90 : 114) * s));

  ctx.fillStyle = '#CBD5E1';
  ctx.font = `600 ${Math.round((isPost ? 22 : 28) * s)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(
    `${payload.streakLabel} · ${payload.activeDaysCount}/7 ${payload.activeDaysLabel}`,
    rightX,
    heroY + Math.round((isPost ? 125 : 158) * s)
  );

  // Pillar percentage bars on Hero right
  const barW = width - pad - Math.round(40 * s) - rightX;
  payload.pillars.slice(0, 3).forEach((pillar, idx) => {
    const py = heroY + Math.round(((isPost ? 156 : 196) + idx * (isPost ? 38 : 48)) * s);
    ctx.fillStyle = '#E2E8F0';
    ctx.font = `600 ${Math.round((isPost ? 20 : 24) * s)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(pillar.label, rightX, py);

    ctx.fillStyle = pillar.color;
    ctx.font = `700 ${Math.round((isPost ? 20 : 24) * s)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.round(pillar.pct * sweepFactor)}%`, rightX + barW, py);
    ctx.textAlign = 'left';

    const trackY = py + Math.round(9 * s);
    drawRoundedRect(ctx, rightX, trackY, barW, Math.round(8 * s), Math.round(4 * s));
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fill();

    const fillW = Math.max(0, (barW * Math.min(100, pillar.pct) * sweepFactor) / 100);
    if (fillW > 2) {
      drawRoundedRect(ctx, rightX, trackY, fillW, Math.round(8 * s), Math.round(4 * s));
      ctx.fillStyle = pillar.color;
      ctx.fill();
    }
  });

  // 7-Day Activity Dots Strip along bottom of Hero Card
  const dotRowY = heroY + heroH - Math.round((isPost ? 52 : 66) * s);
  const dotSpacing = (innerW - Math.round(96 * s)) / 7;
  payload.days.slice(0, 7).forEach((day, idx) => {
    const dx = pad + Math.round(48 * s) + dotSpacing * (idx + 0.5);
    const pillW = Math.round((isPost ? 72 : 88) * s);
    const pillH = Math.round((isPost ? 36 : 42) * s);
    drawRoundedRect(ctx, dx - pillW / 2, dotRowY - pillH / 2, pillW, pillH, Math.round(14 * s));
    ctx.fillStyle = day.frozen
      ? 'rgba(56, 189, 248, 0.25)'
      : day.active
        ? 'rgba(44, 194, 149, 0.28)'
        : 'rgba(255, 255, 255, 0.06)';
    ctx.fill();
    ctx.strokeStyle = day.frozen
      ? '#38BDF8'
      : day.active
        ? theme.accentHex
        : 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = Math.max(1.2, 2 * s);
    ctx.stroke();

    ctx.fillStyle = day.active || day.frozen ? '#FFFFFF' : '#94A3B8';
    ctx.font = `700 ${Math.round((isPost ? 18 : 22) * s)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(day.label, dx, dotRowY + Math.round(7 * s));
    ctx.textAlign = 'left';
  });

  // 4. 2x2 Frosted Highlight Metrics Grid
  const gap = Math.round(28 * s);
  const cardW = (innerW - gap) / 2;
  const gridStartY = heroY + heroH + Math.round((isPost ? 28 : 42) * s);
  const cardH = Math.round((isPost ? 132 : 256) * s);

  payload.metrics.slice(0, 4).forEach((metric, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = pad + col * (cardW + gap);
    const y = gridStartY + row * (cardH + gap);

    drawRoundedRect(ctx, x, y, cardW, cardH, Math.round(28 * s));
    ctx.fillStyle = 'rgba(11, 16, 26, 0.78)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = Math.max(1.5, 2.2 * s);
    ctx.stroke();

    ctx.fillStyle = '#94A3B8';
    ctx.font = `600 ${Math.round((isPost ? 21 : 26) * s)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(metric.label, x + Math.round(30 * s), y + Math.round((isPost ? 46 : 70) * s));

    ctx.fillStyle = metric.accent || '#FFFFFF';
    ctx.font = `700 ${Math.round((isPost ? 38 : 50) * s)}px "JetBrains Mono", monospace`;
    const valText = metric.value.length > 15 ? `${metric.value.slice(0, 14)}…` : metric.value;
    ctx.fillText(valText, x + Math.round(30 * s), y + Math.round((isPost ? 102 : 178) * s));
  });

  // 5. Invite Footer
  const footerY = height - Math.round((isPost ? 96 : 185) * s);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = Math.max(1.2, 2 * s);
  ctx.beginPath();
  ctx.moveTo(pad, footerY - Math.round((isPost ? 34 : 55) * s));
  ctx.lineTo(width - pad, footerY - Math.round((isPost ? 34 : 55) * s));
  ctx.stroke();

  if (payload.username) {
    ctx.fillStyle = theme.accentHex;
    ctx.font = `700 ${Math.round((isPost ? 26 : 34) * s)}px "JetBrains Mono", monospace`;
    ctx.fillText(`@${payload.username}`, pad, footerY);
  }

  ctx.fillStyle = '#CBD5E1';
  ctx.font = `500 ${Math.round((isPost ? 22 : 28) * s)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(payload.invitePrompt, pad, footerY + Math.round((isPost ? 34 : 52) * s));

  const cleanUrl = payload.inviteUrl.replace(/^https?:\/\//, '');
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `600 ${Math.round((isPost ? 20 : 25) * s)}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'right';
  ctx.fillText(cleanUrl.slice(0, 32), width - pad, footerY + Math.round((isPost ? 34 : 52) * s));
  ctx.textAlign = 'left';
}

export async function renderWeeklyVisualPngBlob(
  payload: WeeklyVisualSharePayload
): Promise<Blob> {
  if (typeof document === 'undefined') {
    throw new Error('CANVAS_UNAVAILABLE');
  }

  const width = 1080;
  const height = payload.aspect === 'post' ? 1080 : 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('CANVAS_CONTEXT_UNAVAILABLE');
  }

  const theme = getWeeklyShareTheme(payload.themeId);
  const bgImage = await loadImageWithFallback(theme.imageUrl);

  drawWeeklyShareFrame(ctx, width, height, payload, bgImage, 1, 0.25);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('PNG_EXPORT_FAILED'));
          return;
        }
        resolve(blob);
      },
      'image/png',
      0.96
    );
  });
}

export function isAnimatedVideoExportSupported(): boolean {
  if (typeof document === 'undefined' || typeof MediaRecorder === 'undefined') {
    return false;
  }
  const testCanvas = document.createElement('canvas');
  return typeof testCanvas.captureStream === 'function';
}

export async function renderWeeklyAnimatedVideoBlob(
  payload: WeeklyVisualSharePayload,
  onProgress?: (pct: number) => void
): Promise<{ blob: Blob; extension: string; mimeType: string }> {
  if (!isAnimatedVideoExportSupported()) {
    throw new Error('VIDEO_EXPORT_UNSUPPORTED');
  }

  const width = 720;
  const height = payload.aspect === 'post' ? 720 : 1280;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('CANVAS_CONTEXT_UNAVAILABLE');
  }

  const theme = getWeeklyShareTheme(payload.themeId);
  const bgImage = await loadImageWithFallback(theme.imageUrl);

  const candidateMimes = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  const selectedMime =
    candidateMimes.find((m) => MediaRecorder.isTypeSupported(m)) ?? '';

  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(
    stream,
    selectedMime ? { mimeType: selectedMime, videoBitsPerSecond: 3_600_000 } : undefined
  );

  const chunks: Blob[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) {
      chunks.push(event.data);
    }
  };

  const totalFrames = 105; // 3.5 seconds @ 30fps
  const frameIntervalMs = 1000 / 30;

  return new Promise((resolve, reject) => {
    let timerId = 0;

    recorder.onerror = () => {
      window.clearInterval(timerId);
      stream.getTracks().forEach((t) => t.stop());
      reject(new Error('VIDEO_RECORDING_FAILED'));
    };

    recorder.onstop = () => {
      window.clearInterval(timerId);
      stream.getTracks().forEach((t) => t.stop());
      const outMime = selectedMime || chunks[0]?.type || 'video/webm';
      const blob = new Blob(chunks, { type: outMime });
      if (blob.size === 0) {
        reject(new Error('EMPTY_VIDEO_BLOB'));
        return;
      }
      resolve({
        blob,
        extension: outMime.includes('mp4') ? 'mp4' : 'webm',
        mimeType: outMime,
      });
    };

    // Draw frame 0 first before starting capture
    drawWeeklyShareFrame(ctx, width, height, payload, bgImage, 0.08, 0);
    recorder.start(120);

    let frame = 1;
    timerId = window.setInterval(() => {
      if (frame >= totalFrames) {
        window.clearInterval(timerId);
        onProgress?.(100);
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
        return;
      }

      const t = frame / totalFrames;
      // Smooth easeOutCubic fill over first 38% of clip, hold full at end
      const arcSweep = Math.min(1, t / 0.38);
      const easedSweep = 1 - Math.pow(1 - arcSweep, 3);
      drawWeeklyShareFrame(ctx, width, height, payload, bgImage, easedSweep, t);

      onProgress?.(Math.min(99, Math.round(t * 100)));
      frame += 1;
    }, frameIntervalMs);
  });
}

export async function renderProgressStoryPngBlob(
  payload: StoryShareCardPayload
): Promise<Blob> {
  if (typeof document === 'undefined') {
    throw new Error('CANVAS_UNAVAILABLE');
  }

  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('CANVAS_CONTEXT_UNAVAILABLE');
  }

  // Background
  ctx.fillStyle = '#0B0F17';
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural grid lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.lineWidth = 2;
  for (let y = 160; y < height; y += 160) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Top Header
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(payload.headline, 96, 170);

  ctx.fillStyle = '#2CC295';
  ctx.font = '600 32px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(payload.dateIso, width - 96, 170);
  ctx.textAlign = 'left';

  // Brand Wordmark
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 84px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('KAIRÓS', 96, 290);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 38px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(payload.title, 96, 355);

  // Streak Highlight Container
  drawRoundedRect(ctx, 96, 440, width - 192, 260, 32);
  ctx.fillStyle = '#131A26';
  ctx.fill();
  ctx.strokeStyle = '#263144';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#FBBF24';
  ctx.font = '700 120px "JetBrains Mono", monospace';
  ctx.fillText(`${payload.streakDays}d`, 150, 585);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(payload.streakSuffix, 150, 645);

  // 2x2 Metrics Grid
  const cardW = (width - 192 - 36) / 2;
  const cardH = 310;
  const startY = 760;
  const metrics = [
    { label: payload.caloriesLabel, value: payload.caloriesValue, accent: '#F8FAFC' },
    { label: payload.proteinLabel, value: payload.proteinValue, accent: '#2CC295' },
    { label: payload.workoutLabel, value: payload.workoutValue, accent: '#2CC295' },
    { label: payload.tasksLabel, value: payload.tasksValue, accent: '#F8FAFC' },
  ];

  metrics.forEach((metric, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = 96 + col * (cardW + 36);
    const y = startY + row * (cardH + 36);

    drawRoundedRect(ctx, x, y, cardW, cardH, 28);
    ctx.fillStyle = '#131A26';
    ctx.fill();
    ctx.strokeStyle = '#263144';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(metric.label, x + 36, y + 72);

    ctx.fillStyle = metric.accent;
    ctx.font = '700 48px "JetBrains Mono", monospace';
    const text = metric.value.length > 16 ? `${metric.value.slice(0, 15)}…` : metric.value;
    ctx.fillText(text, x + 36, y + 190);
  });

  // Bottom Invite Footer
  ctx.strokeStyle = '#263144';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(96, 1560);
  ctx.lineTo(width - 96, 1560);
  ctx.stroke();

  if (payload.username) {
    ctx.fillStyle = '#2CC295';
    ctx.font = '600 36px "JetBrains Mono", monospace';
    ctx.fillText(`@${payload.username}`, 96, 1650);
  }

  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(payload.invitePrompt, 96, 1720);

  const cleanUrl = payload.inviteUrl.replace(/^https?:\/\//, '');
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.fillText(cleanUrl.slice(0, 44), 96, 1775);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('PNG_EXPORT_FAILED'));
          return;
        }
        resolve(blob);
      },
      'image/png',
      0.96
    );
  });
}
