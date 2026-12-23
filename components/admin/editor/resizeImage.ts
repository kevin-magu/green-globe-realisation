/**
 * Shrinks a photo in the browser before upload: at most 2400 px wide,
 * re-encoded as JPEG. A 12 MB phone photo usually becomes 400 to 900 KB, which
 * uploads quickly on mobile data and fits the 4 MB server limit. Re-encoding
 * also strips camera metadata such as GPS location.
 */
export interface Resized {
  blob: Blob;
  width: number;
  height: number;
}

const MAX_WIDTH = 2400;
const MAX_BYTES = 3.8 * 1024 * 1024;

export async function resizeImage(file: File): Promise<Resized> {
  if (!/^image\//.test(file.type)) throw new Error('Choose a photo (JPEG, PNG, WebP or HEIC).');
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('This browser cannot read that photo. Try a JPEG or PNG.');
  }
  const scale = Math.min(1, MAX_WIDTH / bitmap.width);
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not prepare the photo.');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  for (const quality of [0.86, 0.78, 0.7, 0.6]) {
    const blob = await new Promise<Blob | null>(res => canvas.toBlob(res, 'image/jpeg', quality));
    if (blob && blob.size <= MAX_BYTES) return { blob, width, height };
  }
  throw new Error('That photo is too large even after shrinking it.');
}
