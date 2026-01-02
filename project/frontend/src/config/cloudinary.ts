import { z } from "zod";

   const fallbackConfig = {
  VITE_CLOUDINARY_CLOUD_NAME: "dco5fyk9f",
  VITE_CLOUDINARY_UPLOAD_PRESET: "tvrepairkathmandu",
};

  const cloudinaryConfigSchema = z.object({
  VITE_CLOUDINARY_CLOUD_NAME: z
    .string()
    .min(1, "Cloudinary cloud name is required"),
  VITE_CLOUDINARY_UPLOAD_PRESET: z
    .string()
    .min(1, "Cloudinary upload preset is required"),
});

let hasLoggedFallback = false;

export const getCloudinaryConfig = () => {
  const cloudName =
    import.meta.env.VITE_CLOUDINARY_CLOUD_NAME ||
    import.meta.env.CLOUDINARY_CLOUD_NAME;

  const uploadPreset =
    import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET ||
    import.meta.env.CLOUDINARY_UPLOAD_PRESET;

  const parsed = cloudinaryConfigSchema.safeParse({
    VITE_CLOUDINARY_CLOUD_NAME: cloudName,
    VITE_CLOUDINARY_UPLOAD_PRESET: uploadPreset,
  });

  if (parsed.success) return parsed.data;

  if (!hasLoggedFallback) {
    console.warn(
      "Cloudinary env vars are missing. Using safe defaults to keep uploads working."
    );
    hasLoggedFallback = true;
  }

  return fallbackConfig;
};
