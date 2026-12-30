import luciaPhoto from "@/assets/participant-lucia.jpg";

const presets: Record<string, string> = { lucia: luciaPhoto };
export const photoSource = (photo: string) => presets[photo] ?? photo;

const load = (source: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Imagem inválida"));
    image.src = source;
  });

function draw(image: HTMLImageElement, width: number, height: number, sx = 0, sy = 0) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Sem suporte a imagens");
  // Transparent pictures would turn black in JPEG.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, width, height);
  context.drawImage(
    image,
    sx,
    sy,
    image.naturalWidth - 2 * sx,
    image.naturalHeight - 2 * sy,
    0,
    0,
    width,
    height,
  );
  return canvas.toDataURL("image/jpeg", 0.85);
}

/** Keeps the proportions and limits the largest side, so the browser copy stays small. */
export async function shrinkImage(source: string, max = 1200) {
  const image = await load(source);
  const ratio = Math.min(1, max / Math.max(image.naturalWidth, image.naturalHeight));
  return draw(
    image,
    Math.round(image.naturalWidth * ratio),
    Math.round(image.naturalHeight * ratio),
  );
}

/** Centered square, for people. */
export async function squarePhoto(file: File, size = 480) {
  const url = URL.createObjectURL(file);
  try {
    const image = await load(url);
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    return draw(
      image,
      size,
      size,
      (image.naturalWidth - side) / 2,
      (image.naturalHeight - side) / 2,
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
