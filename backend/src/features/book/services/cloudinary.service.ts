// utils/upload.ts
import { v2 as cloudinary } from "cloudinary";
import { Readable } from "stream";


export const uploadBuffer = (
  buffer: Buffer,
  folder: string,
  publicId: string,
  resourceType: "image" | "raw"
) => {
  return new Promise<any>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        resource_type: resourceType,
      },
      (err, result) => {
        if (err) return reject(err);
        resolve(result);
      }
    );

    Readable.from(buffer).pipe(stream);
  });
};