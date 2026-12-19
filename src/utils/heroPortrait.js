const visionRoot = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
const modelUrl = 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/1/selfie_segmenter.tflite';
const maxPortraitDimension = 1080;

async function openPortraitSegmenter() {
  try {
    const moduleUrl = visionRoot + '/vision_bundle.mjs';
    const { FilesetResolver, ImageSegmenter } = await import(/* @vite-ignore */ moduleUrl);
    const vision = await FilesetResolver.forVisionTasks(visionRoot + '/wasm');
    return await ImageSegmenter.createFromOptions(vision, {
      baseOptions: { modelAssetPath: modelUrl, delegate: 'CPU' },
      runningMode: 'IMAGE',
      outputConfidenceMasks: true,
    });
  } catch {
    throw new Error('Background removal could not load. Try again online or upload an already transparent PNG.');
  }
}

function applyPersonMask(context, canvas, person) {
  if (!person) throw new Error('Could not detect a person. Try a clear portrait of one person.');
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = person.width;
  maskCanvas.height = person.height;
  const maskContext = maskCanvas.getContext('2d');
  const confidence = person.getAsFloat32Array();
  const mask = maskContext.createImageData(person.width, person.height);
  let foregroundPixels = 0;
  for (let i = 0; i < confidence.length; i++) {
    const alpha = Math.min(1, Math.max(0, (confidence[i] - 0.35) / 0.4));
    mask.data[i * 4 + 3] = alpha * 255;
    if (alpha > 0.5) foregroundPixels++;
  }
  if (foregroundPixels < confidence.length * 0.01) {
    throw new Error('Could not detect a person. Try a clear portrait of one person.');
  }
  if (foregroundPixels > confidence.length * 0.98) {
    throw new Error('Could not separate the person from the background. Try a portrait with more space around the person.');
  }
  maskContext.putImageData(mask, 0, 0);
  context.globalCompositeOperation = 'destination-in';
  context.drawImage(maskCanvas, 0, 0, canvas.width, canvas.height);
}

export async function prepareHeroPortrait(image) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(image);
  } catch {
    throw new Error('Choose a readable JPG, PNG, or WebP portrait.');
  }
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, maxPortraitDimension / Math.max(bitmap.width, bitmap.height));
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d', { willReadFrequently: true });
  try {
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  } finally {
    bitmap.close();
  }

  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
  let transparentPixels = 0;
  let visiblePixels = 0;
  for (let i = 3; i < pixels.length; i += 4) {
    if (pixels[i] < 8) transparentPixels++;
    if (pixels[i] > 127) visiblePixels++;
  }
  if (visiblePixels === 0) throw new Error('Choose a portrait with a visible person.');
  const hasTransparentBackground = transparentPixels >= canvas.width * canvas.height * 0.05;
  if (!hasTransparentBackground) {
    const segmenter = await openPortraitSegmenter();
    try {
      segmenter.segment(canvas, ({ confidenceMasks }) => {
        applyPersonMask(context, canvas, confidenceMasks?.at(-1));
      });
    } finally {
      segmenter.close();
    }
  }

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Could not prepare this portrait. Try a different photo.');
  return new File([blob], 'hero-portrait.png', { type: 'image/png' });
}
