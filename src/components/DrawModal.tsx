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

    // Warm paper background with subtle script baseline guide
    ctx.fillStyle = "#FAF7F2";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#E8DFD1";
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
    ctx.strokeStyle = "#1F1A17";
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
    ctx.fillStyle = "#FAF7F2";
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Handwriting canvas"
    >
      <div className="w-full max-w-xl rounded-2xl border border-paper-200 bg-white p-5 shadow-xl sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-semibold text-ink-900">
              Draw a word
            </h2>
            <p className="text-xs text-ink-500">
              Sketch characters in any Indian script using mouse, touch, or stylus.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-ink-500 transition hover:bg-paper-100 hover:text-ink-900"
            aria-label="Close drawing canvas"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-hidden rounded-xl border border-paper-300 bg-paper-50">
          <canvas
            ref={canvasRef}
            width={640}
            height={320}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="block h-56 w-full touch-none cursor-crosshair sm:h-64"
          />
        </div>

        {/* Toolbar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUndo}
              className="inline-flex items-center gap-1.5 rounded-lg border border-paper-200 bg-paper-50 px-3 py-1.5 text-xs font-medium text-ink-700 hover:bg-paper-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Undo
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 rounded-lg border border-paper-200 bg-paper-50 px-3 py-1.5 text-xs font-medium text-ink-700 hover:bg-paper-100"
            >
              <Eraser className="h-3.5 w-3.5" />
              Clear
            </button>
            <label className="ml-1 flex items-center gap-1.5 text-xs text-ink-500">
              Pen
              <input
                type="range"
                min={2}
                max={14}
                value={strokeWidth}
                onChange={(e) => setStrokeWidth(Number(e.target.value))}
                className="w-16 accent-ink-900"
              />
            </label>
          </div>

          <button
            type="button"
            disabled={!hasInk || recognizing}
            onClick={handleRecognize}
            className="inline-flex items-center gap-2 rounded-xl bg-ink-900 px-4 py-2 text-xs font-medium text-paper-50 transition hover:bg-accent-terracotta disabled:opacity-50"
          >
            {recognizing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Recognizing
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Recognize & Look Up
              </>
            )}
          </button>
        </div>

        {ocrNotice && (
          <p className="mt-3 rounded-xl border border-accent-ochre/25 bg-accent-ochre/5 px-3.5 py-2 text-xs text-accent-ochre">
            {ocrNotice}
          </p>
        )}
      </div>
    </div>
  );
}
