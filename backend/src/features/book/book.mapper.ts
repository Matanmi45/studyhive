import { getSignedPdfUrl } from "./cloudinary-signed";
import { buildResponsiveImage } from "./cloudinary.transform";

export const mapBookResponse = (book: any, includePdf = false) => {
  const cover = buildResponsiveImage(book.coverImage.publicId);

  return {
    id: book._id,
    title: book.title,
    description: book.description,
    authors: book.authors,

    cover: {
      src: cover.fallback,
      srcSet: cover.srcSet,
      blur: book.coverImage.blurDataUrl,
    },

    ...(includePdf && {
      pdfUrl: getSignedPdfUrl(book.pdfFile.publicId),
    }),

    rating: {
      average: book.ratingAverage,
      count: book.ratingCount,
    },

    views: book.viewsCount,
  };
};