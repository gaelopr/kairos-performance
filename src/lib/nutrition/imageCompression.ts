function encodeCanvasJpeg(
  source: ImageBitmap | HTMLImageElement,
  srcWidth: number,
  srcHeight: number,
  maxDimension: number,
  quality: number
): { jpegDataUrl: string; base64: string } {
  const scale = Math.min(1, maxDimension / Math.max(srcWidth || 1, srcHeight || 1));
  const width = Math.max(1, Math.round((srcWidth || 1) * scale));
  const height = Math.max(1, Math.round((srcHeight || 1) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('IMAGE_CANVAS_UNAVAILABLE');
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'medium';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(source, 0, 0, width, height);

  const jpegDataUrl = canvas.toDataURL('image/jpeg', quality);
  if (!jpegDataUrl || !jpegDataUrl.startsWith('data:image/jpeg;base64,')) {
    throw new Error('IMAGE_ENCODE_FAILED');
  }
  const commaIdx = jpegDataUrl.indexOf(',');
  const base64 = commaIdx >= 0 ? jpegDataUrl.slice(commaIdx + 1) : jpegDataUrl;
  return { jpegDataUrl, base64 };
}

export async function compressImageFileToBase64(
  file: File,
  maxDimension = 720
): Promise<{ base64: string; mimeType: 'image/jpeg'; previewUrl: string }> {
  const isHeic =
    /\.(heic|heif)$/i.test(file.name || '') ||
    /heic|heif/i.test(file.type || '');

  let bitmap: ImageBitmap | null = null;
  let objectUrl: string | null = null;
  let fallbackImg: HTMLImageElement | null = null;

  try {
    if (typeof createImageBitmap === 'function') {
      try {
        bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      } catch {
        try {
          bitmap = await createImageBitmap(file);
        } catch {
          bitmap = null;
        }
      }
    }

    if (!bitmap) {
      let srcUrl = '';
      if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        objectUrl = URL.createObjectURL(file);
        srcUrl = objectUrl;
      } else {
        srcUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('IMAGE_READ_FAILED'));
          reader.readAsDataURL(file);
        });
      }

      fallbackImg = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () =>
          reject(new Error(isHeic ? 'IMAGE_HEIC_UNSUPPORTED' : 'IMAGE_FORMAT_UNSUPPORTED'));
        image.src = srcUrl;
      });
    }

    const source = bitmap ?? fallbackImg!;
    const srcW = bitmap ? bitmap.width : fallbackImg!.naturalWidth || fallbackImg!.width;
    const srcH = bitmap ? bitmap.height : fallbackImg!.naturalHeight || fallbackImg!.height;

    let result = encodeCanvasJpeg(source, srcW, srcH, maxDimension, 0.72);
    if (result.base64.length > 450_000) {
      result = encodeCanvasJpeg(source, srcW, srcH, Math.min(maxDimension, 540), 0.62);
    }

    return {
      base64: result.base64,
      mimeType: 'image/jpeg',
      previewUrl: result.jpegDataUrl,
    };
  } finally {
    if (bitmap && typeof bitmap.close === 'function') {
      bitmap.close();
    }
    if (objectUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(objectUrl);
    }
  }
}
