"use client";

import { useEffect, useRef, useState } from "react";
import { Eraser, Loader2, RotateCcw, Sparkles, X } from "lucide-react";

interface DrawModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitText: (text: string) => void;
}

export function DrawModal({ open, onClose, onSubmitText }: DrawModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [hasInk, setHasInk] = useState(false);
  const [strokeWidth, setStrokeWidth] = useState(6);
  const [recognizing, setRecognizing] = useState(false);
  const [ocrNotice, setOcrNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Light drawing pad with subtle script baseline guide
    ctx.fillStyle = "#f5f5f5";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#dcdcdc";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(24, canvas.height * 0.68);
    ctx.lineTo(canvas.width - 24, canvas.height * 0.68);
    ctx.stroke();
    ctx.setLineDash([]);
    setHistory([canvas.toDataURL("image/png")]);
    setHasInk(false);
    setOcrNotice(null);
  }, [open]);

  if (!open) return null;

  function getPoint(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    lastPointRef.current = getPoint(e);
    setOcrNotice(null);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const last = lastPointRef.current;
    if (!canvas || !ctx || !last) return;

    const pt = getPoint(e);
    ctx.strokeStyle = "#1e1e1e";
    ctx.lineWidth = strokeWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();

    lastPointRef.current = pt;
    setHasInk(true);
  }

  function handlePointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.releasePointerCapture(e.pointerId);
      setHistory((prev) => [...prev.slice(-19), canvas.toDataURL("image/png")]);
    }
    isDrawingRef.current = false;
    lastPointRef.current = null;
  }

  function handleClear() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.fillStyle = "#f5f5f5";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHistory([canvas.toDataURL("image/png")]);
    setHasInk(false);
    setOcrNotice(null);
  }

  function handleUndo() {
    if (history.length <= 1) {
      handleClear();
      return;
    }
    const nextHistory = history.slice(0, -1);
    const prevSnapshot = nextHistory[nextHistory.length - 1];
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      setHistory(nextHistory);
      setHasInk(nextHistory.length > 1);
    };
    img.src = prevSnapshot;
  }

  async function handleRecognize() {
    const canvas = canvasRef.current;
    if (!canvas || !hasInk) return;
    setRecognizing(true);
    setOcrNotice(null);

    try {
      const imageBase64 = canvas.toDataURL("image/png");
      const res = await fetch("/api/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: imageBase64 }),
      });
      const data = await res.json();
      if (data.text && String(data.text).trim()) {
        onSubmitText(String(data.text).trim());
        onClose();
        return;
      }
      setOcrNotice(
        data.message ||
          "Drawing captured! Live Sarvam Document AI OCR will plug in here once configured."
      );
    } catch {
      setOcrNotice("Could not reach /api/ocr. Please try again.");
    } finally {
      setRecognizing(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: "var(--overlay)" }}
      role="dialog"
      aria-modal="true"
      aria-label="Handwriting canvas"
    >
      <div className="max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto overscroll-contain rounded-3xl border border-border bg-surface p-4 text-foreground shadow-xl sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-xl font-medium tracking-[-0.02em] text-foreground">
              Draw a word
            </h2>
            <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
              Sketch characters in any Indian script using mouse, touch, or stylus.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-muted-foreground transition hover:bg-surface-high hover:text-foreground"
            aria-label="Close drawing canvas"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-hidden rounded-lg border border-border bg-[#f5f5f5]">
          <canvas
            ref={canvasRef}
            width={640}
            height={320}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="block h-48 w-full touch-none cursor-crosshair sm:h-64"
          />
        </div>

        {/* Toolbar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUndo}
              className="btn-secondary h-10 px-3 py-0 text-xs sm:h-9"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Undo
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="btn-secondary h-10 px-3 py-0 text-xs sm:h-9"
            >
              <Eraser className="h-3.5 w-3.5" />
              Clear
            </button>
            <label className="ml-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              Pen
              <input
                type="range"
                min={2}
                max={14}
                value={strokeWidth}
                onChange={(e) => setStrokeWidth(Number(e.target.value))}
                className="w-14 sm:w-16"
                style={{ accentColor: "rgb(var(--color-secondary))" }}
              />
            </label>
          </div>

          <button
            type="button"
            disabled={!hasInk || recognizing}
            onClick={handleRecognize}
            className="btn-primary h-10 px-4 py-0 text-xs sm:h-9"
          >
            {recognizing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Recognizing
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Recognize &amp; Look Up
              </>
            )}
          </button>
        </div>

        {ocrNotice && (
          <p className="mt-3 rounded-lg border border-warning/40 bg-warning/10 px-3.5 py-2 text-xs text-foreground">
            {ocrNotice}
          </p>
        )}
      </div>
    </div>
  );
}
