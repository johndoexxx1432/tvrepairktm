import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import StarRating from "@/components/StarRating";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import * as api from "@/services/apiService";
import { User } from "@/types";

const MAX_PROFILE_IMAGE_BYTES = 3 * 1024 * 1024;
const MAX_ORIGINAL_PROFILE_IMAGE_BYTES = 15 * 1024 * 1024;
const MAX_PROFILE_IMAGE_MB = MAX_PROFILE_IMAGE_BYTES / (1024 * 1024);
const MAX_IMAGE_DIMENSION = 768;
const PROFILE_IMAGE_QUALITY = 0.8;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const appendCacheBuster = (url: string, token: number) => {
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}v=${token}`;
};

const formatFileSize = (bytes: number) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const loadImage = (file: File) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not read this image. Please choose another file."));
    };
    image.src = objectUrl;
  });

const blobFromCanvas = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Could not prepare this image for upload."));
          return;
        }
        resolve(blob);
      },
      type,
      quality
    );
  });

const prepareProfileImage = async (file: File): Promise<File> => {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    throw new Error("Please choose a JPEG, PNG, or WebP image.");
  }

  if (file.size > MAX_ORIGINAL_PROFILE_IMAGE_BYTES) {
    throw new Error(`Please choose an image under ${formatFileSize(MAX_ORIGINAL_PROFILE_IMAGE_BYTES)} before compression.`);
  }

  const image = await loadImage(file);
  const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Your browser could not resize the image. Please try a smaller file.");
  }

  context.drawImage(image, 0, 0, width, height);
  const outputType = file.type === "image/png" ? "image/webp" : file.type;
  const blob = await blobFromCanvas(canvas, outputType, PROFILE_IMAGE_QUALITY);

  if (blob.size > MAX_PROFILE_IMAGE_BYTES) {
    throw new Error(`The compressed image is ${formatFileSize(blob.size)}. Please choose an image under ${MAX_PROFILE_IMAGE_MB} MB.`);
  }

  const extension = outputType === "image/webp" ? "webp" : "jpg";
  const baseName = file.name.replace(/\.[^.]+$/, "") || "profile-image";
  return new File([blob], `${baseName}.${extension}`, { type: outputType, lastModified: Date.now() });
};

const ProfilePage: React.FC = () => {
  const { id } = useParams();
  const { currentUser, manuallySetCurrentUser } = useAuth();
  const { reviews } = useData();
  const hasForeignProfileParam = Boolean(id && id !== currentUser?.id);

  const [profile, setProfile] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [originalName, setOriginalName] = useState("");
  const [phone, setPhone] = useState("");
  const [originalPhone, setOriginalPhone] = useState("");
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profileImagePreviewUrl, setProfileImagePreviewUrl] = useState<string | null>(null);
  const [profileImageStatus, setProfileImageStatus] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isPreparingImage, setIsPreparingImage] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updateMessage, setUpdateMessage] = useState<string | null>(null);
  const [profileImageVersion, setProfileImageVersion] = useState(() => Date.now());

  const currentProfileImageSrc = profile?.profilePictureUrl
    ? appendCacheBuster(profile.profilePictureUrl, profileImageVersion)
    : null;
  const avatarSrc = profileImagePreviewUrl || currentProfileImageSrc;
  const profileInitial = (profile?.name || profile?.username || "U").trim().charAt(0).toUpperCase() || "U";

  const myReviews = useMemo(() => {
    if (!currentUser?.id) return [];
    return reviews
      .filter((review) => review.userId === currentUser.id || review.authorId === currentUser.id)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [reviews, currentUser?.id]);

  const averageRating = useMemo(() => {
    if (myReviews.length === 0) return 0;
    const sum = myReviews.reduce((acc, item) => acc + Number(item.rating || 0), 0);
    return Math.round((sum / myReviews.length) * 10) / 10;
  }, [myReviews]);

  const hasChanges =
    name.trim() !== originalName.trim() ||
    phone.trim() !== originalPhone.trim() ||
    Boolean(profileImage);
  const isBusy = isLoading || isPreparingImage || isUpdating;

  useEffect(() => {
    if (!profileImage) {
      setProfileImagePreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(profileImage);
    setProfileImagePreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [profileImage]);

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      if (!currentUser?.id) {
        setProfile(null);
        setError("Please sign in to view your profile.");
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = (await api.getMe()) as User;

        if (isMounted) {
          setProfile(data);
          setName(data.name || "");
          setOriginalName(data.name || "");
          setPhone(data.contactNumber || "");
          setOriginalPhone(data.contactNumber || "");
        }
      } catch (err) {
        if (isMounted) {
          setProfile(null);
          setError(err instanceof Error ? err.message : "Failed to fetch profile.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [currentUser?.id]);

  const resetForm = () => {
    setName(originalName);
    setPhone(originalPhone);
    setProfileImage(null);
    setProfileImageStatus(null);
    setUploadProgress(0);
    setUpdateMessage(null);
    setError(null);
  };

  const handleImageSelection = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    event.target.value = "";
    setProfileImage(null);
    setProfileImageStatus(null);
    setUpdateMessage(null);
    setError(null);

    if (!selectedFile) return;

    setIsPreparingImage(true);
    try {
      const preparedImage = await prepareProfileImage(selectedFile);
      setProfileImage(preparedImage);
      setProfileImageStatus(
        selectedFile.size === preparedImage.size
          ? `Ready to upload (${formatFileSize(preparedImage.size)}).`
          : `Image optimized from ${formatFileSize(selectedFile.size)} to ${formatFileSize(preparedImage.size)}.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not prepare the image.");
    } finally {
      setIsPreparingImage(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!currentUser?.id) {
      setUpdateMessage("Please sign in to update your profile.");
      return;
    }

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      setError("Name is required.");
      return;
    }

    setIsUpdating(true);
    setUpdateMessage(null);
    setError(null);
    setUploadProgress(profileImage ? 0 : 100);

    try {
      const payload = profileImage ? new FormData() : { name: trimmedName, contactNumber: trimmedPhone };

      if (payload instanceof FormData) {
        payload.append("name", trimmedName);
        payload.append("contactNumber", trimmedPhone);
        payload.append("image", profileImage);
      }

      const updatedProfile = (await api.updateMyProfile(payload, setUploadProgress)) as User;
      setProfile(updatedProfile);
      manuallySetCurrentUser({ ...currentUser, ...updatedProfile });
      setName(updatedProfile.name || "");
      setOriginalName(updatedProfile.name || "");
      setPhone(updatedProfile.contactNumber || "");
      setOriginalPhone(updatedProfile.contactNumber || "");
      setProfileImage(null);
      setProfileImageStatus(null);
      setProfileImageVersion(Date.now());
      setUploadProgress(100);
      setUpdateMessage("Profile updated successfully.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update profile.";
      setError(message.includes("413") || message.toLowerCase().includes("too large") ? "The image is too large for the server after compression. Please choose a smaller profile image." : message);
      setUploadProgress(0);
    } finally {
      setIsUpdating(false);
    }
  };

  if (hasForeignProfileParam) {
    return (
      <main className="min-h-screen w-full bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-semibold text-slate-950">Profile unavailable</h1>
          <p className="mt-2 text-slate-600">For privacy, this page only shows the signed-in user's profile.</p>
          <Link to="/" className="mt-6 inline-flex rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">
            Go home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="grid gap-6 lg:grid-cols-[auto,1fr,auto] lg:items-center">
            <div className="relative h-28 w-28 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 sm:h-32 sm:w-32">
              {avatarSrc ? (
                <img src={avatarSrc} alt={profile?.name || "Profile"} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-4xl font-semibold text-slate-500">{profileInitial}</div>
              )}
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500">My profile</p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">{profile?.name || currentUser?.name || "Your account"}</h1>
              <div className="mt-3 flex flex-wrap gap-2 text-sm text-slate-600">
                <span className="rounded-full border border-slate-200 px-3 py-1">{profile?.email || currentUser?.email}</span>
                <span className="rounded-full border border-slate-200 px-3 py-1">{profile?.role || currentUser?.role}</span>
                {profile?.username && <span className="rounded-full border border-slate-200 px-3 py-1">@{profile.username}</span>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:min-w-72">
              <div className="rounded-2xl border border-slate-200 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Reviews</p>
                <p className="mt-2 text-2xl font-semibold text-slate-950">{myReviews.length}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Average</p>
                <p className="mt-2 text-2xl font-semibold text-slate-950">{averageRating || "—"}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 p-4 sm:col-span-1 col-span-2">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Contact</p>
                <p className="mt-2 truncate text-sm font-semibold text-slate-950">{profile?.contactNumber || "Not set"}</p>
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr),420px]">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-slate-950">Edit profile</h2>
              <p className="mt-1 text-sm text-slate-600">Update your name, contact number, and profile photo in one save.</p>
            </div>

            {isLoading ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">Loading profile...</div>
            ) : (
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="grid gap-6 md:grid-cols-[180px,1fr] md:items-start">
                  <div className="flex flex-col items-start gap-3">
                    <div className="h-36 w-36 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                      {avatarSrc ? (
                        <img src={avatarSrc} alt="Profile preview" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-4xl font-semibold text-slate-500">{profileInitial}</div>
                      )}
                    </div>
                    <label className="inline-flex cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                      Choose image
                      <input type="file" accept={ACCEPTED_IMAGE_TYPES.join(",")} className="sr-only" onChange={handleImageSelection} disabled={isBusy} />
                    </label>
                    <p className="text-xs text-slate-500">JPEG, PNG, or WebP. Resized to {MAX_IMAGE_DIMENSION}px and kept under {MAX_PROFILE_IMAGE_MB} MB.</p>
                  </div>

                  <div className="grid gap-4">
                    <label className="block">
                      <span className="text-sm font-medium text-slate-700">Name</span>
                      <input
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-950 shadow-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
                        placeholder="Your name"
                        disabled={isBusy}
                      />
                    </label>
                    <label className="block">
                      <span className="text-sm font-medium text-slate-700">Contact number</span>
                      <input
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-950 shadow-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
                        placeholder="Phone number"
                        disabled={isBusy}
                      />
                    </label>
                  </div>
                </div>

                {(profileImageStatus || isPreparingImage || isUpdating || error || updateMessage) && (
                  <div className="space-y-3">
                    {profileImageStatus && <p className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">{profileImageStatus}</p>}
                    {isPreparingImage && <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">Optimizing image before upload...</p>}
                    {isUpdating && profileImage && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <div className="flex items-center justify-between text-sm text-slate-600">
                          <span>Uploading image</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                          <div className="h-full rounded-full bg-slate-900 transition-all" style={{ width: `${uploadProgress}%` }} />
                        </div>
                      </div>
                    )}
                    {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
                    {updateMessage && !error && <p className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{updateMessage}</p>}
                  </div>
                )}

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={isBusy || !hasChanges}
                    className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isBusy || !hasChanges}
                    className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isUpdating ? "Saving..." : "Save changes"}
                  </button>
                </div>
              </form>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">Recent reviews</h2>
                <p className="mt-1 text-sm text-slate-600">Your latest feedback.</p>
              </div>
              {averageRating > 0 && <StarRating rating={averageRating} />}
            </div>

            {myReviews.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">No reviews yet.</div>
            ) : (
              <div className="space-y-3">
                {myReviews.slice(0, 5).map((review) => (
                  <article key={review.id} className="rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-slate-950">{review.title || review.subject || "Review"}</h3>
                        <p className="mt-1 text-xs text-slate-500">{new Date(review.timestamp).toLocaleDateString()}</p>
                      </div>
                      <StarRating rating={Number(review.rating || 0)} />
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{review.comment || review.content || "No comment provided."}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
};

export default ProfilePage;
