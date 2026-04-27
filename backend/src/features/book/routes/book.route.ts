// routes/book.routes.ts

import { Router } from "express";
import { BookController } from "../controllers/book.controller";
import { requireAuth, requireBookFiles } from "../middleware/auth.middleware";
import { createBookSchema } from "../schemas/book.schema";
import { validate } from "../validator/book.valiadator";
import { multerUploader } from "@/lib/multer";



const router = Router();

router.post(
  "/",
  requireAuth,
  multerUploader,
  requireBookFiles,
  validate(createBookSchema),
  BookController.create
);

router.get("/:id", requireAuth, BookController.get);

router.delete("/:id", requireAuth, BookController.delete);

router.patch(
  "/:id",
  requireAuth,
  multerUploader,
  BookController.update
);

export default router;