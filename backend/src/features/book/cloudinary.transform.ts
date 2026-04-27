// utils/cloudinary-transform.ts
import cloudinary from "@/lib/cloudinary";


export const buildResponsiveImage = (publicId: string) => {
  const sizes = [200, 400, 800];

  const srcSet = sizes
    .map((w) =>
      `${cloudinary.url(publicId, {
        width: w,
        crop: "fill",
        quality: "auto",
        fetch_format: "auto",
      })} ${w}w`
    )
    .join(", ");

  const fallback = cloudinary.url(publicId, {
    width: 400,
    quality: "auto",
    fetch_format: "auto",
  });

  return { srcSet, fallback };
};