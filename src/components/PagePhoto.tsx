"use client";
import { useRef, useState, type PointerEvent } from "react";
import { Camera } from "lucide-react";
import { recognize } from "@/lib/recognize";
type Point = { x: number; y: number };
type Box = { left: number; top: number; width: number; height: number };

export function PagePhoto({
  lang,
  onRead,
}: {
  lang: string;
  onRead: (text: string) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const start = useRef<Point | null>(null);
  const [area, setArea] = useState<Box>();
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function load(file: File) {
    setReady(false);
    setArea(undefined);
    setBusy(true);
    setError("");
    try {
      if (file.size > 20000000) throw Error();
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
      const image = canvas.current!;
      image.width = bitmap.width * scale;
      image.height = bitmap.height * scale;
      const ctx = image.getContext("2d")!;
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, image.width, image.height);
      ctx.drawImage(bitmap, 0, 0, image.width, image.height);
      bitmap.close();
      setReady(true);
    } catch {
      setError("Choose a readable photo under 20 MB.");
    } finally {
      setBusy(false);
    }
  }
  function point(e: PointerEvent<HTMLCanvasElement>) {
    const bounds = e.currentTarget.getBoundingClientRect();
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    return {
      x: clamp((e.clientX - bounds.left) / bounds.width),
      y: clamp((e.clientY - bounds.top) / bounds.height),
    };
  }
  function drag(e: PointerEvent<HTMLCanvasElement>) {
    if (!start.current || busy || !e.isPrimary) return;
    const a = start.current,
      b = point(e);
    setArea({
      left: Math.min(a.x, b.x),
      top: Math.min(a.y, b.y),
      width: Math.abs(a.x - b.x),
      height: Math.abs(a.y - b.y),
    });
  }
  async function scan() {
    const image = canvas.current!;
    const box = area || { left: 0, top: 0, width: 1, height: 1 };
    const width = box.width * image.width,
      height = box.height * image.height;
    if (width < 15 || height < 10) {
      setError("Drag a larger box around the text.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const cropped = document.createElement("canvas");
      const scale = Math.min(2, 1800 / Math.max(width, height));
      cropped.width = width * scale + 32;
      cropped.height = height * scale + 32;
      const ctx = cropped.getContext("2d")!;
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, cropped.width, cropped.height);
      ctx.filter = "grayscale(1) contrast(130%)";
      ctx.drawImage(
        image,
        box.left * image.width,
        box.top * image.height,
        width,
        height,
        16,
        16,
        cropped.width - 32,
        cropped.height - 32,
      );
      const text = await recognize(cropped.toDataURL(), lang, true);
      if (!text) throw Error();
      onRead(text.slice(0, 16000));
      setReady(false);
      image.width = 1;
    } catch {
      setError(
        "No clear text found. Adjust the box or choose a sharper photo.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mt-3">
      <label className="btn-secondary relative cursor-pointer overflow-hidden px-4 py-2 text-sm focus-within:ring-2 focus-within:ring-primary">
        <Camera size={16} />
        {ready ? "Replace photo" : "Choose page photo"}
        <input
          className="absolute inset-0 opacity-0 cursor-pointer"
          type="file"
          accept="image/*"
          aria-label="Page photo"
          disabled={busy}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void load(file);
            e.target.value = "";
          }}
        />
      </label>
      <div hidden={!ready}>
        <p className="my-3 text-sm">
          Drag a box around a line or paragraph, or read the whole page. Only
          the area you submit goes to Sarvam for recognition.
        </p>
        <div className="relative w-fit max-w-full mx-auto overflow-hidden">
          <canvas
            ref={canvas}
            aria-label="Select text area on photo"
            className="max-h-[55vh] max-w-full touch-none cursor-crosshair"
            onPointerDown={(e) => {
              if (busy || !e.isPrimary) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              start.current = point(e);
              setArea(undefined);
              setError("");
            }}
            onPointerMove={drag}
            onPointerUp={(e) => {
              drag(e);
              start.current = null;
            }}
            onPointerCancel={() => {
              start.current = null;
            }}
          />
          {area && (
            <div
              className="pointer-events-none absolute border-2 border-primary shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]"
              style={{
                left: area.left * 100 + "%",
                top: area.top * 100 + "%",
                width: area.width * 100 + "%",
                height: area.height * 100 + "%",
              }}
            />
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button disabled={busy} className="btn-primary" onClick={scan}>
            {area ? "Read selected area" : "Read whole page"}
          </button>
          {area && (
            <button
              className="chip"
              disabled={busy}
              onClick={() => {
                setArea(undefined);
                setError("");
              }}
            >
              Reset box
            </button>
          )}
          <button
            className="chip"
            disabled={busy}
            onClick={() => {
              setReady(false);
              canvas.current!.width = 1;
              setError("");
            }}
          >
            Remove photo
          </button>
        </div>
      </div>
      <p className="text-sm" role="status">
        {busy ? "Reading photo…" : error}
      </p>
    </div>
  );
}
