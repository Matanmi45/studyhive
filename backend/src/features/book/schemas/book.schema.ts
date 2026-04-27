// schemas/book.validation.ts
import { z } from "zod";

export const createBookSchema = z.object({
  title: z.string(),
  slug: z.string(),
  description: z.string().optional(),
  authors: z.array(z.string()), // username or email
  categories: z.string(),
  downloadPrice: z.number().optional(),
  totalChapters: z.number(),
});

export type CreateBookInput = z.infer<typeof createBookSchema>;