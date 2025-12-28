import { addImageUrlToHistory } from "../services/imageHistoryService";
import { getCloudinaryConfig } from "../config/cloudinary";

let hasHistoryWarning = false;

const safelyAddImageUrlToHistory = (url: string) => {
  if (!url) return;

  try {
    if (typeof addImageUrlToHistory === "function") {
      addImageUrlToHistory(url);
      return;
    }
  } catch (error) {
    console.warn("Image history tracking failed:", error);
  }

  if (!hasHistoryWarning) {
    console.warn(
      "Image upload history is unavailable. Uploads will continue without saving history."
    );
    hasHistoryWarning = true;
  }
};

export const uploadToCloudinary = async (
  file: File,
  resourceType: "image" | "video" | "raw" | "auto" = "auto"
): Promise<string> => {
  try {
    const {
      VITE_CLOUDINARY_CLOUD_NAME: cloudName,
      VITE_CLOUDINARY_UPLOAD_PRESET: uploadPreset,
    } = getCloudinaryConfig();

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);

    const url = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`;

    const response = await fetch(url, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || "Cloudinary upload failed");
    }

    const data = await response.json();

    if (data?.secure_url) {
      if (
        resourceType === "image" ||
        (resourceType === "auto" && data.resource_type === "image")
      ) {
        safelyAddImageUrlToHistory(data.secure_url);
      }
    } else {
      throw new Error("Cloudinary did not return a secure URL");
    }

    return data.secure_url;
  } catch (error) {
    console.error("Error uploading to Cloudinary:", error);
    throw error;
  }
};
