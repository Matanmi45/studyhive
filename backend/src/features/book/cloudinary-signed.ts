import cloudinary from "@/lib/cloudinary";

export const getSignedPdfUrl = (publicId: string) => {
  return cloudinary.url(publicId, {
    resource_type: "raw",
    sign_url: true,
    type: "authenticated", // 🔥 important
    expires_at: Math.floor(Date.now() / 1000) + 60 * 10, // 10 mins
  });
};