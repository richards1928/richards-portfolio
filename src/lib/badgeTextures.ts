import { SITE_CONFIG } from "@/config/siteConfig";
import { STAMP_CONFIGS } from "@/components/PassportStamps";
import { buildQrMatrix } from "@/components/VCardQrCode";
import type { StampId } from "@/context/PassportContext";

export type BadgeThemeMode = "light" | "dark";

interface BadgePalette {
  bg: string;
  surface: string;
  secondary: string;
  border: string;
  inkPrimary: string;
  inkSecondary: string;
  accentPrimary: string;
  accentFill: string;
  accentSoft: string;
  btnSolidBg: string;
  btnSolidText: string;
  graph: string[];
}

function getPalette(theme: BadgeThemeMode): BadgePalette {
  if (theme === "dark") {
    return {
      bg: "#22171B",
      surface: "#181114",
      secondary: "#2C1E23",
      border: "#593E48",
      inkPrimary: "#F5EFE6",
      inkSecondary: "#CFC3B8",
      accentPrimary: "#E299AB",
      accentFill: "#8F3B53",
      accentSoft: "#C47A8D",
      btnSolidBg: "#F5EFE6",
      btnSolidText: "#181114",
      graph: ["#33242A", "#5D3140", "#873E54", "#B9637B", "#E299AB"],
    };
  }
  return {
    bg: "#FFFCF7",
    surface: "#F5F0E8",
    secondary: "#EAE2D6",
    border: "#DDD4C8",
    inkPrimary: "#29251F",
    inkSecondary: "#564E46",
    accentPrimary: "#722F42",
    accentFill: "#722F42",
    accentSoft: "#A66B78",
    btnSolidBg: "#29251F",
    btnSolidText: "#FFFCF7",
    graph: ["#EAE2D6", "#DFC5CA", "#C28D99", "#965063", "#722F42"],
  };
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fillRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string,
  lineWidth = 2
) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export interface FrontBadgeDrawOptions {
  canvas: HTMLCanvasElement;
  theme: BadgeThemeMode;
  photo: HTMLImageElement | null;
  stampCount: number;
  totalStamps: number;
  isComplete: boolean;
}

export function drawFrontBadgeCanvas({
  canvas,
  theme,
  photo,
  stampCount,
  totalStamps,
  isComplete,
}: FrontBadgeDrawOptions) {
  const W = 720;
  const H = 1098;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const p = getPalette(theme);
  ctx.clearRect(0, 0, W, H);

  // Card background
  fillRoundedRect(ctx, 0, 0, W, H, 54, p.bg);

  // Subtle top highlight sheen on dark card
  if (theme === "dark") {
    const grad = ctx.createLinearGradient(0, 0, 0, 260);
    grad.addColorStop(0, "rgba(245, 239, 230, 0.08)");
    grad.addColorStop(1, "rgba(245, 239, 230, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, 260);
  }

  // Subtle inner card border
  roundRectPath(ctx, 4, 4, W - 8, H - 8, 50);
  ctx.strokeStyle = isComplete ? p.accentPrimary : p.border;
  ctx.lineWidth = isComplete ? 5 : 3;
  ctx.stroke();

  const padX = 44;

  // Lanyard slot cutout
  fillRoundedRect(ctx, W / 2 - 58, 28, 116, 20, 10, p.secondary, p.border, 2);
  fillRoundedRect(ctx, W / 2 - 28, 36, 56, 4, 2, theme === "dark" ? "rgba(245,239,230,0.28)" : "rgba(41,37,31,0.28)");

  // Top Header Row: RD monogram + RICHARDS DAKARAPU + 2026
  const headerY = 76;
  ctx.beginPath();
  ctx.arc(padX + 26, headerY + 26, 26, 0, Math.PI * 2);
  ctx.fillStyle = p.accentFill;
  ctx.fill();

  ctx.fillStyle = "#FFFCF7";
  ctx.font = "600 22px Georgia, 'Times New Roman', serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("RD", padX + 26, headerY + 27);

  ctx.fillStyle = p.inkPrimary;
  ctx.font = "600 28px Georgia, 'Times New Roman', serif";
  ctx.textAlign = "left";
  ctx.fillText("RICHARDS DAKARAPU", padX + 68, headerY + 27);

  ctx.fillStyle = p.accentPrimary;
  ctx.font = "700 24px 'Courier New', monospace";
  ctx.textAlign = "right";
  ctx.fillText("2026", W - padX, headerY + 27);

  // Header divider
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, 146);
  ctx.lineTo(W - padX, 146);
  ctx.stroke();

  // Portrait Photo Frame
  const photoX = padX;
  const photoY = 172;
  const photoW = W - padX * 2;
  const photoH = 492;

  ctx.save();
  roundRectPath(ctx, photoX, photoY, photoW, photoH, 26);
  ctx.fillStyle = p.secondary;
  ctx.fill();
  ctx.clip();

  if (photo && photo.complete && photo.naturalWidth > 0) {
    // Object-cover crop biased toward top 18% (matching object-[center_18%])
    const imgRatio = photo.naturalWidth / photo.naturalHeight;
    const boxRatio = photoW / photoH;
    let drawW = photoW;
    let drawH = photoH;
    let offsetX = photoX;
    let offsetY = photoY;

    if (imgRatio > boxRatio) {
      drawH = photoH;
      drawW = photoH * imgRatio;
      offsetX = photoX - (drawW - photoW) / 2;
    } else {
      drawW = photoW;
      drawH = photoW / imgRatio;
      offsetY = photoY - (drawH - photoH) * 0.18;
    }
    ctx.drawImage(photo, offsetX, offsetY, drawW, drawH);
  } else {
    // Clean monogram fallback while photo finishes decoding
    ctx.fillStyle = p.accentFill;
    ctx.font = "600 96px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("RD", photoX + photoW / 2, photoY + photoH / 2);
  }

  // HYDERABAD corner pill
  fillRoundedRect(ctx, photoX + photoW - 196, photoY + photoH - 60, 178, 42, 8, "rgba(81, 32, 47, 0.94)", "rgba(166, 107, 120, 0.55)", 2);
  ctx.fillStyle = "#FFFCF7";
  ctx.font = "600 20px 'Courier New', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("HYDERABAD", photoX + photoW - 107, photoY + photoH - 38);
  ctx.restore();

  // Photo border
  roundRectPath(ctx, photoX, photoY, photoW, photoH, 26);
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Identity Details (Centered)
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = p.inkPrimary;
  ctx.font = "500 50px Georgia, 'Times New Roman', serif";
  ctx.fillText("RICHARDS DAKARAPU", W / 2, 738);

  ctx.fillStyle = p.accentPrimary;
  ctx.font = "700 24px 'Courier New', monospace";
  ctx.fillText("FULL-STACK DEVELOPER", W / 2, 792);

  ctx.fillStyle = p.inkSecondary;
  ctx.font = "500 21px 'Courier New', monospace";
  ctx.fillText("DRAG · TOSS · CLICK TO FLIP", W / 2, 840);

  // Footer divider
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, 922);
  ctx.lineTo(W - padX, 922);
  ctx.stroke();

  // Footer Row: Stamps Counter / Complete CTA + Flip Pill
  const footerY = 956;
  const footerH = 74;

  if (isComplete) {
    fillRoundedRect(ctx, padX, footerY, W - padX * 2 - 96, footerH, 37, p.btnSolidBg);
    ctx.fillStyle = p.btnSolidText;
    ctx.font = "600 24px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Pass complete → Let's talk", padX + (W - padX * 2 - 96) / 2, footerY + footerH / 2 + 1);

    // Compact flip icon circle
    fillRoundedRect(ctx, W - padX - 74, footerY, 74, footerH, 37, p.accentFill);
    ctx.fillStyle = "#FFFCF7";
    ctx.font = "600 30px sans-serif";
    ctx.fillText("↺", W - padX - 37, footerY + footerH / 2 + 1);
  } else {
    // Stamps X/9 pill
    const pillW = 286;
    fillRoundedRect(ctx, padX, footerY, pillW, footerH, 37, p.secondary, p.border, 2);

    ctx.beginPath();
    ctx.arc(padX + 34, footerY + footerH / 2, 7, 0, Math.PI * 2);
    ctx.fillStyle = p.accentFill;
    ctx.fill();

    ctx.fillStyle = p.inkPrimary;
    ctx.font = "600 24px 'Courier New', monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(`Stamps ${stampCount}/${totalStamps}`, padX + 56, footerY + footerH / 2 + 1);

    // Flip button pill
    const flipW = 166;
    fillRoundedRect(ctx, W - padX - flipW, footerY, flipW, footerH, 37, p.accentFill);
    ctx.fillStyle = "#FFFCF7";
    ctx.font = "600 24px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText("FLIP ↺", W - padX - flipW / 2, footerY + footerH / 2 + 1);
  }
}

export interface BackBadgeDrawOptions {
  canvas: HTMLCanvasElement;
  theme: BadgeThemeMode;
  collectedSet: Set<StampId>;
  hydTime: string;
  graphWeeks: number[][];
  isComplete: boolean;
}

export function drawBackBadgeCanvas({
  canvas,
  theme,
  collectedSet,
  hydTime,
  graphWeeks,
  isComplete,
}: BackBadgeDrawOptions) {
  const W = 720;
  const H = 1098;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const p = getPalette(theme);
  ctx.clearRect(0, 0, W, H);

  fillRoundedRect(ctx, 0, 0, W, H, 54, p.bg);
  roundRectPath(ctx, 4, 4, W - 8, H - 8, 50);
  ctx.strokeStyle = isComplete ? p.accentPrimary : p.border;
  ctx.lineWidth = isComplete ? 5 : 3;
  ctx.stroke();

  const padX = 36;

  // Lanyard slot cutout
  fillRoundedRect(ctx, W / 2 - 48, 24, 96, 16, 8, p.secondary, p.border, 2);

  // Back header: HYD time + Stamps count
  const hdrY = 74;
  ctx.beginPath();
  ctx.arc(padX + 10, hdrY, 7, 0, Math.PI * 2);
  ctx.fillStyle = p.accentFill;
  ctx.fill();

  ctx.fillStyle = p.inkPrimary;
  ctx.font = "700 23px 'Courier New', monospace";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(`HYD · ${hydTime || "IST"}`, padX + 28, hdrY + 1);

  const countPillW = 210;
  fillRoundedRect(ctx, W - padX - countPillW, hdrY - 22, countPillW, 44, 22, p.secondary, p.border, 2);
  ctx.fillStyle = p.accentPrimary;
  ctx.font = "700 21px 'Courier New', monospace";
  ctx.textAlign = "center";
  ctx.fillText(`Stamps ${collectedSet.size}/${STAMP_CONFIGS.length}`, W - padX - countPillW / 2, hdrY + 1);

  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, 114);
  ctx.lineTo(W - padX, 114);
  ctx.stroke();

  // 3x3 Passport Stamps Grid
  const gridTop = 136;
  const gap = 14;
  const cellW = (W - padX * 2 - gap * 2) / 3;
  const cellH = 122;

  STAMP_CONFIGS.forEach((cfg, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const x = padX + col * (cellW + gap);
    const y = gridTop + row * (cellH + gap);

    ctx.save();
    roundRectPath(ctx, x, y, cellW, cellH, 18);
    ctx.fillStyle = p.surface;
    ctx.fill();
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);

    const stamped = collectedSet.has(cfg.id);
    if (!stamped) {
      ctx.fillStyle = p.inkSecondary;
      ctx.font = "600 20px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(cfg.shortTitle.toUpperCase(), x + cellW / 2, y + cellH / 2);
    } else {
      // Authentic rotated ink stamp seal
      const cx = x + cellW / 2;
      const cy = y + cellH / 2;
      ctx.translate(cx, cy);
      ctx.rotate((cfg.rotation * Math.PI) / 180);

      const stampColor = theme === "dark" ? "#E299AB" : "#722F42";
      ctx.strokeStyle = stampColor;
      ctx.fillStyle = stampColor;

      // Outer ink ring
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.stroke();

      // Inner dashed ring
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Monogram center
      ctx.font = "700 24px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(cfg.shortTitle.slice(0, 4).toUpperCase(), 0, -4);

      ctx.font = "700 13px 'Courier New', monospace";
      ctx.fillText("VERIFIED", 0, 18);
    }
    ctx.restore();
  });

  // Currently Building Strip
  const buildY = 550;
  fillRoundedRect(ctx, padX, buildY, W - padX * 2, 66, 16, p.surface, p.border, 2);
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = "700 21px 'Courier New', monospace";
  ctx.fillStyle = p.accentPrimary;
  ctx.fillText("Building:", padX + 20, buildY + 34);
  ctx.fillStyle = p.inkPrimary;
  ctx.font = "500 21px 'Courier New', monospace";
  const buildingLabel = SITE_CONFIG.currentlyBuilding.slice(0, 32);
  ctx.fillText(buildingLabel, padX + 148, buildY + 34);

  // Utility Row: vCard QR (left) + GitHub 12w Contribution Graph (right)
  const utilY = 640;
  const qrBoxW = 196;
  const qrBoxH = 236;

  // High-contrast cream quiet zone for scannable QR
  fillRoundedRect(ctx, padX, utilY, qrBoxW, qrBoxH, 22, "#FFFCF7", p.border, 2);
  const vcardUrl = `${SITE_CONFIG.siteUrl.replace(/\/$/, "")}${SITE_CONFIG.vcardPath}`;
  const matrix = buildQrMatrix(vcardUrl);
  const quiet = 2;
  const totalModules = matrix.length + quiet * 2;
  const qrDrawSize = 166;
  const qrStartX = padX + (qrBoxW - qrDrawSize) / 2;
  const qrStartY = utilY + 14;
  const modSize = qrDrawSize / totalModules;

  ctx.fillStyle = "#29251F";
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (matrix[r][c]) {
        ctx.fillRect(
          qrStartX + (c + quiet) * modSize,
          qrStartY + (r + quiet) * modSize,
          Math.ceil(modSize),
          Math.ceil(modSize)
        );
      }
    }
  }
  ctx.fillStyle = "#722F42";
  ctx.font = "700 22px 'Courier New', monospace";
  ctx.textAlign = "center";
  ctx.fillText("vCard", padX + qrBoxW / 2, utilY + qrBoxH - 24);

  // GitHub Contribution Graph box
  const ghX = padX + qrBoxW + 20;
  const ghW = W - padX - ghX;
  const ghH = qrBoxH;
  fillRoundedRect(ctx, ghX, utilY, ghW, ghH, 22, p.surface, p.border, 2);

  ctx.textAlign = "left";
  ctx.fillStyle = p.inkPrimary;
  ctx.font = "700 22px 'Courier New', monospace";
  ctx.fillText(`@${SITE_CONFIG.githubUsername}`, ghX + 20, utilY + 34);

  ctx.textAlign = "right";
  ctx.fillStyle = p.inkSecondary;
  ctx.font = "500 20px 'Courier New', monospace";
  ctx.fillText("12w", ghX + ghW - 20, utilY + 34);

  const gPad = 20;
  const gStartX = ghX + gPad;
  const gStartY = utilY + 62;
  const gGap = 6;
  const weeksCount = Math.min(12, graphWeeks.length);
  const sq = Math.floor((ghW - gPad * 2 - gGap * (weeksCount - 1)) / weeksCount);

  for (let w = 0; w < weeksCount; w++) {
    const col = graphWeeks[w];
    for (let d = 0; d < Math.min(7, col.length); d++) {
      const lvl = Math.max(0, Math.min(4, col[d]));
      fillRoundedRect(
        ctx,
        gStartX + w * (sq + gGap),
        gStartY + d * (sq + gGap),
        sq,
        sq,
        4,
        p.graph[lvl]
      );
    }
  }

  // Bottom Footer Divider & Action Pills
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, 922);
  ctx.lineTo(W - padX, 922);
  ctx.stroke();

  const footerY = 956;
  const footerH = 74;
  if (isComplete) {
    fillRoundedRect(ctx, padX, footerY, W - padX * 2 - 96, footerH, 37, p.btnSolidBg);
    ctx.fillStyle = p.btnSolidText;
    ctx.font = "600 24px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText("Pass complete → Let's talk", padX + (W - padX * 2 - 96) / 2, footerY + footerH / 2 + 1);

    fillRoundedRect(ctx, W - padX - 74, footerY, 74, footerH, 37, p.accentFill);
    ctx.fillStyle = "#FFFCF7";
    ctx.font = "600 30px sans-serif";
    ctx.fillText("↻", W - padX - 37, footerY + footerH / 2 + 1);
  } else {
    fillRoundedRect(ctx, padX, footerY, 270, footerH, 37, p.surface, p.border, 2);
    ctx.fillStyle = p.inkPrimary;
    ctx.font = "600 22px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText("CLICK TO FLIP", padX + 135, footerY + footerH / 2 + 1);

    const flipW = 166;
    fillRoundedRect(ctx, W - padX - flipW, footerY, flipW, footerH, 37, p.accentFill);
    ctx.fillStyle = "#FFFCF7";
    ctx.font = "600 24px 'Courier New', monospace";
    ctx.fillText("FLIP ↻", W - padX - flipW / 2, footerY + footerH / 2 + 1);
  }
}

/**
 * Generates a high-resolution woven burgundy fabric texture with subtle twill ridges,
 * stitched borders, and repeating "RICHARDS DAKARAPU · HYDERABAD" site typography.
 */
export function createWovenLanyardCanvas(theme: BadgeThemeMode): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const baseBg = theme === "dark" ? "#4F1D2C" : "#642638";
  const ridgeLight = theme === "dark" ? "rgba(244, 188, 203, 0.12)" : "rgba(255, 252, 247, 0.10)";
  const ridgeDark = "rgba(18, 10, 13, 0.24)";
  const stitchColor = theme === "dark" ? "rgba(226, 153, 171, 0.35)" : "rgba(245, 240, 232, 0.30)";
  const textColor = theme === "dark" ? "#F4BCCB" : "#F5F0E8";

  ctx.fillStyle = baseBg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Woven diagonal twill texture
  for (let y = -128; y < canvas.height + 128; y += 8) {
    ctx.strokeStyle = ridgeLight;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y + 64);
    ctx.stroke();

    ctx.strokeStyle = ridgeDark;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, y + 4);
    ctx.lineTo(canvas.width, y + 68);
    ctx.stroke();
  }

  // Subtle stitched edge lines
  ctx.strokeStyle = stitchColor;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(10, canvas.height);
  ctx.moveTo(canvas.width - 10, 0);
  ctx.lineTo(canvas.width - 10, canvas.height);
  ctx.stroke();
  ctx.setLineDash([]);

  // Repeating woven site name rotated along the length of the strap
  ctx.save();
  ctx.translate(canvas.width / 2, 0);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = textColor;
  ctx.globalAlpha = 0.88;
  ctx.font = "700 20px 'Courier New', monospace";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const phrase = "RICHARDS DAKARAPU  ·  HYDERABAD  ·  ";
  for (let x = 24; x < canvas.height; x += 490) {
    ctx.fillText(phrase, x, 0);
  }
  ctx.restore();

  return canvas;
}
