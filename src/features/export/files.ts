export async function loadBrandMark() {
  const image = new Image();
  image.src = "/brand/trevo.svg";
  await image.decode();
  return image;
}

export function canvasPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob?.type === "image/png" && blob.size) resolve(blob);
      else reject(new Error("PNG unavailable"));
    }, "image/png");
  });
}

export function downloadFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    // Give browsers time to consume the temporary URL after the click.
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }
}
