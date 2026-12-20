// Resizes in the browser and re-encodes as JPEG. Re-encoding drops EXIF data (such as GPS location).
export async function resize(file: File, max: number, q: number) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.drawImage(bmp, 0, 0, w, h);
  const blob = await new Promise<Blob | null>((res) => c.toBlob(res, "image/jpeg", q));
  if (!blob) throw new Error("This image couldn’t be processed. Use a JPEG, PNG or WebP file.");
  return { blob, width: w, height: h };
}
