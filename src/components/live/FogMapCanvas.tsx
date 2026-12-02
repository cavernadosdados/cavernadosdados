import { useCallback, useEffect, useRef, useState } from "react";
import { CloudFog, Eraser, Eye, Paintbrush } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  type FogMask,
  hideAllFog,
  paintFogCells,
  revealAllFog,
} from "@/lib/handoutFog";

interface FogMapCanvasProps {
  imageUrl: string;
  title: string;
  mask: FogMask;
  editable: boolean;
  onSaveMask?: (next: FogMask) => void;
}

export function FogMapCanvas({
  imageUrl,
  title,
  mask,
  editable,
  onSaveMask,
}: FogMapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [localMask, setLocalMask] = useState<FogMask>(mask);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [mode, setMode] = useState<"reveal" | "hide">("reveal");
  const [brushRadius, setBrushRadius] = useState(2.2);
  const paintingRef = useRef(false);
  const latestMaskRef = useRef<FogMask>(mask);

  useEffect(() => {
    if (!paintingRef.current) {
      setLocalMask(mask);
      latestMaskRef.current = mask;
    }
  }, [mask]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !imgLoaded) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    // Build fog overlay on offscreen canvas so revealed cells punch clean soft holes
    const fogCanvas = document.createElement("canvas");
    fogCanvas.width = w;
    fogCanvas.height = h;
    const fctx = fogCanvas.getContext("2d");
    if (!fctx) return;

    // Master sees faint map beneath fog; players see dense cavern mist
    fctx.fillStyle = editable ? "rgba(8, 12, 10, 0.72)" : "rgba(8, 12, 10, 0.98)";
    fctx.fillRect(0, 0, w, h);

    const cellW = w / localMask.cols;
    const cellH = h / localMask.rows;
    const radius = Math.max(cellW, cellH) * 0.92;

    fctx.globalCompositeOperation = "destination-out";
    for (const idx of localMask.revealed) {
      const col = idx % localMask.cols;
      const row = Math.floor(idx / localMask.cols);
      const cx = (col + 0.5) * cellW;
      const cy = (row + 0.5) * cellH;
      const grad = fctx.createRadialGradient(cx, cy, radius * 0.35, cx, cy, radius);
      grad.addColorStop(0, "rgba(0,0,0,1)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      fctx.fillStyle = grad;
      fctx.beginPath();
      fctx.arc(cx, cy, radius, 0, Math.PI * 2);
      fctx.fill();
    }

    ctx.drawImage(fogCanvas, 0, 0);
  }, [editable, imgLoaded, localMask]);

  useEffect(() => {
    draw();
  }, [draw]);

  const paintAtClientPos = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const next = paintFogCells(latestMaskRef.current, nx, ny, brushRadius, mode);
    latestMaskRef.current = next;
    setLocalMask(next);
  };

  const finishStroke = () => {
    if (!paintingRef.current) return;
    paintingRef.current = false;
    onSaveMask?.(latestMaskRef.current);
  };

  return (
    <div className="space-y-2.5">
      {editable && (
        <div className="flex items-center justify-between gap-2 flex-wrap bg-muted/40 border border-border rounded-lg px-3 py-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Button
              type="button"
              size="sm"
              variant={mode === "reveal" ? "default" : "outline"}
              className="h-7 text-xs gap-1"
              onClick={() => setMode("reveal")}
            >
              <Eraser className="h-3.5 w-3.5" />
              Revelar área
            </Button>
            <Button
              type="button"
              size="sm"
              variant={mode === "hide" ? "default" : "outline"}
              className="h-7 text-xs gap-1"
              onClick={() => setMode("hide")}
            >
              <Paintbrush className="h-3.5 w-3.5" />
              Cobrir névoa
            </Button>

            <div className="flex items-center gap-1 ml-1">
              {[
                { label: "P", val: 1.3 },
                { label: "M", val: 2.2 },
                { label: "G", val: 3.6 },
              ].map((b) => (
                <Button
                  key={b.label}
                  type="button"
                  size="sm"
                  variant={brushRadius === b.val ? "secondary" : "ghost"}
                  className="h-7 w-7 p-0 text-xs"
                  onClick={() => setBrushRadius(b.val)}
                >
                  {b.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 text-xs gap-1"
              onClick={() => {
                const next = revealAllFog(latestMaskRef.current);
                latestMaskRef.current = next;
                setLocalMask(next);
                onSaveMask?.(next);
              }}
            >
              <Eye className="h-3 w-3" />
              Revelar tudo
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 text-xs gap-1"
              onClick={() => {
                const next = hideAllFog(latestMaskRef.current);
                latestMaskRef.current = next;
                setLocalMask(next);
                onSaveMask?.(next);
              }}
            >
              <CloudFog className="h-3 w-3" />
              Cobrir tudo
            </Button>
          </div>
        </div>
      )}

      <div className="relative rounded-lg overflow-hidden border border-border bg-background">
        <img
          ref={imgRef}
          src={imageUrl}
          alt={title}
          data-no-lightbox="true"
          className="hidden"
          onLoad={(e) => {
            const img = e.currentTarget;
            if (canvasRef.current && img.naturalWidth > 0) {
              const maxW = 1000;
              const scale = Math.min(1, maxW / img.naturalWidth);
              canvasRef.current.width = Math.round(img.naturalWidth * scale);
              canvasRef.current.height = Math.round(img.naturalHeight * scale);
            }
            setImgLoaded(true);
          }}
        />

        <canvas
          ref={canvasRef}
          data-no-lightbox="true"
          className={
            editable
              ? "w-full h-auto block touch-none cursor-crosshair select-none"
              : "w-full h-auto block select-none"
          }
          onPointerDown={(e) => {
            if (!editable) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            paintingRef.current = true;
            paintAtClientPos(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!editable || !paintingRef.current) return;
            paintAtClientPos(e.clientX, e.clientY);
          }}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
        />
      </div>

      {editable && (
        <p className="text-[11px] text-muted-foreground">
          Pinte sobre o mapa para revelar ou cobrir a névoa. Os jogadores veem apenas as áreas reveladas em tempo real.
        </p>
      )}
    </div>
  );
}