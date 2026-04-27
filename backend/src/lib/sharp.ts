// utils/image-processor.ts
import sharp from "sharp";

export const processCoverImage = async (buffer: Buffer) => {
  // 1. Normalize + compress
  const optimized = await sharp(buffer)
    .resize(1200, 1600, { fit: "inside" }) // high quality master
    .jpeg({ quality: 85 })
    .toBuffer();

  // 2. Thumbnail version
  const thumbnail = await sharp(buffer)
    .resize(300, 400)
    .jpeg({ quality: 70 })
    .toBuffer();

  return { optimized, thumbnail };
};

export const generateBlurPlaceholder = async (buffer: Buffer) => {
  const tiny = await sharp(buffer)
    .resize(20)
    .jpeg({ quality: 40 })
    .toBuffer();

  return `data:image/jpeg;base64,${tiny.toString("base64")}`;
};