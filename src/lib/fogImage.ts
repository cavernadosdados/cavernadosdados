import type { FogMask } from "./handoutFog";

/** Bake only revealed cells into a new image. The private original is never sent to players. */
export async function renderFogImage(source: Blob, mask: FogMask): Promise<Blob> {
  const bitmap = await createImageBitmap(source);
  try {
    const scale = Math.min(1, 1600 / bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Não foi possível preparar o mapa.");
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--fog-color").trim() || "#080c0a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const cellW = canvas.width / mask.cols;
    const cellH = canvas.height / mask.rows;
    ctx.save();
    ctx.beginPath();
    for (const idx of mask.revealed) {
      ctx.rect((idx % mask.cols) * cellW, Math.floor(idx / mask.cols) * cellH, cellW, cellH);
    }
    ctx.clip();
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    ctx.restore();
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Não foi possível salvar a névoa.")), "image/png");
    });
  } finally {
    bitmap.close();
  }
}