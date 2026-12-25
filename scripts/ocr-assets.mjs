import { copyFileSync, mkdirSync } from "node:fs";
mkdirSync("public/ocr", { recursive: true });
for (const code of "eng hin tam tel mal kan mar guj pan ben ori".split(" ")) {
  const file = code + ".traineddata.gz";
  copyFileSync(
    "node_modules/@tesseract.js-data/" + code + "/4.0.0_best_int/" + file,
    "public/ocr/" + file,
  );
}
copyFileSync(
  "node_modules/tesseract.js/dist/worker.min.js",
  "public/ocr/worker.min.js",
);
for (const name of [
  "tesseract-core-lstm.wasm.js",
  "tesseract-core-simd-lstm.wasm.js",
])
  copyFileSync("node_modules/tesseract.js-core/" + name, "public/ocr/" + name);
