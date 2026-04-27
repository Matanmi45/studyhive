import multer, { FileFilterCallback } from "multer";
import { Request } from "express";
import { MulterFileTypeError } from "./utils/multerError";


const storage = multer.memoryStorage();

const fileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
): void => {
  const allowedTypes: string[] = [
    "image/jpeg",
    "image/png",
    "image/jpg",
    "image/webp",
    "application/pdf",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new MulterFileTypeError("File type not allowed. Only images and PDFs are accepted."));
  }

  //  if (file.mimetype.startsWith("image")) {
  //   cb(null, true);
  // } else {
  //   cb(
  //     new MulterFileTypeError(
  //       "Not an image. Please upload only image file",
  //     ) as any,
  //     false
  //   );
  // }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});

export const multerUploader = upload.fields([
  { name: "coverphoto", maxCount: 1 },
  { name: "pdffile", maxCount: 1 }
]);