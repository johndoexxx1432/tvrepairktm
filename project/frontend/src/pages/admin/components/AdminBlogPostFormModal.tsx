import React, {
  useEffect,
  useState,
  useCallback,
  useContext,
  createContext,
  useRef,
} from "react";

import {
  BlogPost,
  TextContentBlock,
  ImageContentBlock,
  PostStatus,
} from "../../../types";
import Modal from "../../../components/Modal";
import { uploadToCloudinary } from "../../../utils/cloudinaryUploader";
import { useToast } from "@/contexts/ToastContext";
import { useAdmin } from "@/contexts/AdminContext";
import {
  DraftRestoredNotice,
  usePersistentDraft,
} from "../../../utils/usePersistentDraft";

interface AdminBlogPostFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingPost: BlogPost | null;
  onSubmitSuccess: () => void;
}

const MAX_BLOG_IMAGES = 5;

const initialBlogPostFormData: Omit<
  BlogPost,
  "id" | "createdAt" | "updatedAt"
> = {
  title: "",
  author: "",
  snippet: "",
  fullContentBlocks: [],
  imageUrls: [],
  videoUrl: "",
  audioUrl: "",
  category: "",
  status: PostStatus.Draft,
};

// Common Styles
const inputStyle =
  "mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-800 disabled:bg-gray-100";
const labelStyle = "block text-sm font-medium text-gray-700";
const buttonStyle =
  "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";
const scrollableFormContainerStyle = "max-h-[80vh] overflow-y-auto pr-3";
const fileInputStyle =
  "w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100";

const AdminBlogPostFormModal: React.FC<AdminBlogPostFormModalProps> = ({
  isOpen,
  onClose,
  editingPost,
  onSubmitSuccess,
}) => {
  const { addBlogPostAsAdmin, updateBlogPostAsAdmin } = useAdmin();
  const { addToast } = useToast();

  const [formData, setFormData] = useState<
    Omit<BlogPost, "id" | "createdAt" | "updatedAt">
  >(initialBlogPostFormData);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [galleryImageFiles, setGalleryImageFiles] = useState<File[]>([]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [selectedVideoFileName, setSelectedVideoFileName] = useState<
    string | null
  >(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [selectedAudioFileName, setSelectedAudioFileName] = useState<
    string | null
  >(null);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const imageBlockInputRef = useRef<HTMLInputElement>(null);
  const blogDraft = usePersistentDraft(
    `admin:blog-post:${editingPost?.id || "new"}`,
    formData,
    setFormData,
    {
      enabled: isOpen,
      fileNotice:
        "Local media files are not saved; please reselect unsaved images, video, or audio after refresh.",
      isEmpty: (draft) =>
        !draft.title.trim() &&
        !draft.snippet.trim() &&
        !(draft.fullContentBlocks || []).length &&
        !(draft.imageUrls || []).length,
    },
  );

  useEffect(() => {
    if (editingPost) {
      setFormData({
        title: editingPost.title,
        author: editingPost.author,
        snippet: editingPost.snippet,
        fullContentBlocks: editingPost.fullContentBlocks || [],
        imageUrls: editingPost.imageUrls || [],
        videoUrl: editingPost.videoUrl || "",
        audioUrl: editingPost.audioUrl || "",
        category: editingPost.category || "",
        status: editingPost.status,
      });
      setImagePreviews(editingPost.imageUrls || []);
      setSelectedVideoFileName(editingPost.videoUrl || null);
      setSelectedAudioFileName(editingPost.audioUrl || null);
    } else {
      setFormData(initialBlogPostFormData);
      setImagePreviews([]);
      setSelectedVideoFileName(null);
      setSelectedAudioFileName(null);
    }
    setGalleryImageFiles([]);
    setVideoFile(null);
    setAudioFile(null);
  }, [editingPost, isOpen]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleContentBlockChange = (
    index: number,
    field: string,
    value: string | number,
  ) => {
    setFormData((prev) => {
      const newBlocks = [...prev.fullContentBlocks];
      const block = { ...newBlocks[index] };
      (block as any)[field] = value;
      newBlocks[index] = block;
      return { ...prev, fullContentBlocks: newBlocks };
    });
  };

  const addContentBlock = (type: "text" | "image") => {
    if (type === "image") {
      triggerImageBlockUpload();
    } else {
      setFormData((p) => ({
        ...p,
        fullContentBlocks: [
          ...p.fullContentBlocks,
          { type: "text", content: "" },
        ],
      }));
    }
  };

  const handleImageForBlockUpload = async (file: File) => {
    if (!file.type.startsWith("image/"))
      return addToast("Invalid file.", "error");
    setIsUploadingMedia(true);
    try {
      const url = await uploadToCloudinary(file, "image");
      let newImageUrls = [...(formData.imageUrls || [])];
      if (newImageUrls.length >= MAX_BLOG_IMAGES)
        return addToast(`Max ${MAX_BLOG_IMAGES} images.`, "error");
      newImageUrls.push(url);
      const imageIndex = newImageUrls.length - 1;
      const newBlock: ImageContentBlock = {
        type: "image",
        imageUrlsIndex: imageIndex,
        altText: file.name.split(".")[0],
        caption: "",
      };
      setFormData((prev) => ({
        ...prev,
        imageUrls: newImageUrls,
        fullContentBlocks: [...prev.fullContentBlocks, newBlock],
      }));
      setImagePreviews(newImageUrls);
      addToast(`Image uploaded.`, "success");
    } catch (err) {
      addToast("Upload failed.", "error");
    } finally {
      setIsUploadingMedia(false);
    }
  };

  const triggerImageBlockUpload = () => imageBlockInputRef.current?.click();
  const onImageBlockFileSelected = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) handleImageForBlockUpload(e.target.files[0]);
    e.target.value = "";
  };
  const removeContentBlock = (index: number) =>
    setFormData((p) => ({
      ...p,
      fullContentBlocks: p.fullContentBlocks.filter((_, i) => i !== index),
    }));
  const moveContentBlock = (index: number, dir: "up" | "down") => {
    setFormData((p) => {
      const newBlocks = [...p.fullContentBlocks];
      const item = newBlocks[index];
      const newIndex = dir === "up" ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= newBlocks.length) return p;
      newBlocks.splice(index, 1);
      newBlocks.splice(newIndex, 0, item);
      return { ...p, fullContentBlocks: newBlocks };
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsUploadingMedia(true);
    let finalVideoUrl = formData.videoUrl;
    if (videoFile)
      finalVideoUrl = await uploadToCloudinary(videoFile, "video").catch(
        () => "",
      );

    let finalAudioUrl = formData.audioUrl || "";
    if (audioFile)
      finalAudioUrl = await uploadToCloudinary(audioFile, "video").catch(
        () => "",
      );

    setIsUploadingMedia(false);
    const finalData = {
      ...formData,
      videoUrl: finalVideoUrl,
      audioUrl: finalAudioUrl,
    };
    let success = false;
    if (editingPost) {
      success = await updateBlogPostAsAdmin(editingPost.id, finalData);
    } else {
      success = await addBlogPostAsAdmin(finalData);
    }
    if (success) {
      blogDraft.clearDraft();
      onSubmitSuccess();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingPost ? "Edit Blog Post" : "Add New Blog Post"}
      maxWidthClass="max-w-3xl"
    >
      <form
        onSubmit={handleSubmit}
        className={`${scrollableFormContainerStyle} space-y-4`}
      >
        <DraftRestoredNotice
          restored={blogDraft.restored}
          onClear={blogDraft.clearDraft}
          fileNotice="Local media files are not saved; please reselect unsaved images, video, or audio after refresh."
        />
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Title"
          required
          className={inputStyle}
        />
        <input
          type="text"
          name="author"
          value={formData.author}
          onChange={handleChange}
          placeholder="Author"
          required
          className={inputStyle}
        />
        <textarea
          name="snippet"
          value={formData.snippet}
          onChange={handleChange}
          placeholder="Snippet (Short Summary)"
          required
          rows={2}
          className={inputStyle}
        />

        <div>
          <label className={labelStyle}>Content Blocks</label>
          <div className="space-x-2 mb-2">
            <button
              type="button"
              onClick={() => addContentBlock("text")}
              className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded"
            >
              Add Text
            </button>
            <button
              type="button"
              onClick={() => addContentBlock("image")}
              className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded"
            >
              Add Image
            </button>
            <input
              type="file"
              ref={imageBlockInputRef}
              onChange={onImageBlockFileSelected}
              accept="image/*"
              className="hidden"
            />
          </div>
          <div className="space-y-2 border p-2 rounded-md max-h-60 overflow-y-auto bg-gray-50">
            {formData.fullContentBlocks.map((block, index) => (
              <div key={index} className="p-2 border rounded bg-white">
                <div className="flex justify-between items-center text-xs font-medium">
                  <span>
                    {block.type} Block #{index + 1}
                  </span>
                  <div>
                    <button
                      type="button"
                      onClick={() => moveContentBlock(index, "up")}
                      disabled={index === 0}
                    >
                      &uarr;
                    </button>
                    <button
                      type="button"
                      onClick={() => moveContentBlock(index, "down")}
                      disabled={index === formData.fullContentBlocks.length - 1}
                    >
                      &darr;
                    </button>
                    <button
                      type="button"
                      onClick={() => removeContentBlock(index)}
                      className="text-red-500 ml-2"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                {block.type === "text" && (
                  <textarea
                    value={block.content}
                    onChange={(e) =>
                      handleContentBlockChange(index, "content", e.target.value)
                    }
                    rows={3}
                    className={`${inputStyle} text-sm`}
                  />
                )}
                {block.type === "image" && (
                  <>
                    <select
                      value={block.imageUrlsIndex}
                      onChange={(e) =>
                        handleContentBlockChange(
                          index,
                          "imageUrlsIndex",
                          parseInt(e.target.value),
                        )
                      }
                      className={`${inputStyle} text-sm`}
                    >
                      <option value="-1">-- Select Image --</option>
                      {(formData.imageUrls || []).map((url, imgIdx) => (
                        <option key={url} value={imgIdx}>
                          Image {imgIdx + 1}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Alt text"
                      value={block.altText || ""}
                      onChange={(e) =>
                        handleContentBlockChange(
                          index,
                          "altText",
                          e.target.value,
                        )
                      }
                      className={`${inputStyle} text-sm mt-1`}
                    />
                    <input
                      type="text"
                      placeholder="Caption"
                      value={block.caption || ""}
                      onChange={(e) =>
                        handleContentBlockChange(
                          index,
                          "caption",
                          e.target.value,
                        )
                      }
                      className={`${inputStyle} text-sm mt-1`}
                    />
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        <input
          type="text"
          name="category"
          value={formData.category}
          onChange={handleChange}
          placeholder="Category (e.g., TV Care Tip)"
          className={inputStyle}
        />
        <select
          name="status"
          value={formData.status}
          onChange={handleChange}
          className={inputStyle}
        >
          <option value={PostStatus.Draft}>Draft</option>
          <option value={PostStatus.Published}>Published</option>
        </select>
        <button
          type="submit"
          className={`${buttonStyle} w-full mt-2`}
          disabled={isUploadingMedia}
        >
          {isUploadingMedia
            ? "Processing..."
            : editingPost
              ? "Save Changes"
              : "Add Post"}
        </button>
      </form>
    </Modal>
  );
};

export default AdminBlogPostFormModal;
