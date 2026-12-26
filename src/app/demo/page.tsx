import Link from "next/link";

export const metadata = { title: "Watch the demo · ReadMor" };

export default function DemoPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
      <Link href="/" className="text-sm text-muted-foreground">← Back to ReadMor</Link>
      <h1 className="mt-8 font-heading text-4xl font-medium">ReadMor in 52 seconds</h1>
      <p className="my-5 text-muted-foreground">
        Follow a handwritten Punjabi word from recognition to translation and pronunciation.
        See how the next reader finds its saved meaning.
      </p>
      <video controls playsInline preload="metadata" width={1280} height={920}
        aria-label="ReadMor submission demo" className="w-full rounded-xl border border-border">
        <source src="/readmor-demo.mp4" type="video/mp4" />
      </video>
      <Link href="/readmor-demo.mp4" className="mt-4 inline-block text-sm underline">Open the MP4</Link>
    </main>
  );
}
