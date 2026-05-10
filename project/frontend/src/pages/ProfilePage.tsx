import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useToast } from "@/contexts/ToastContext";
import StarRating from "@/components/StarRating";
import * as api from "@/services/apiService";
import { User } from "@/types";

const ProfilePage: React.FC = () => {
  const MAX_PROFILE_IMAGE_SIZE_MB = 7;
  const appendCacheBuster = (url: string, token: number) => {
    const separator = url.includes("?") ? "&" : "?";
    return `${url}${separator}v=${token}`;
  };
  const { id } = useParams();
  const { currentUser, manuallySetCurrentUser } = useAuth();
  const { reviews } = useData();
  const { addToast } = useToast();
  const hasForeignProfileParam = Boolean(id && id !== currentUser?.id);
  const userId = currentUser?.id;

  const [profile, setProfile] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [originalName, setOriginalName] = useState("");
  const [phone, setPhone] = useState("");
  const [originalPhone, setOriginalPhone] = useState("");
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profileImagePreviewUrl, setProfileImagePreviewUrl] = useState<string | null>(null);
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updateMessage, setUpdateMessage] = useState<string | null>(null);
  const [profileImageVersion, setProfileImageVersion] = useState(() => Date.now());
  const profileImageInputRef = useRef<HTMLInputElement | null>(null);
  const currentProfileImageSrc = profile?.profilePictureUrl
    ? profile.profilePictureUrl.includes("v=")
      ? profile.profilePictureUrl
      : appendCacheBuster(profile.profilePictureUrl, profileImageVersion)
    : null;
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

  useEffect(() => {
    if (!profileImage) {
      setProfileImagePreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(profileImage);
    setProfileImagePreviewUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [profileImage]);

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      if (!userId) {
        setProfile(null);
        setError("No user selected.");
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
  }, [userId]);

  const handleUpdateProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!userId) {
      const message = "No user selected.";
      setUpdateMessage(message);
      addToast(message, "error");
      return;
    }

    setIsUpdating(true);
    setUpdateMessage(null);

    try {
      let updatedProfile: User | null = null;
      const trimmedName = name.trim();
      const trimmedPhone = phone.trim();
      const hasNewProfileImage = Boolean(profileImage);

      if (!trimmedName) {
        throw new Error("Name is required.");
      }

      if (!profileImage) {
        updatedProfile = (await api.updateMyProfile({
          name: trimmedName,
          contactNumber: trimmedPhone,
        })) as User;
      } else {
        const formData = new FormData();
        formData.append("name", trimmedName);
        formData.append("contactNumber", trimmedPhone);
        formData.append("image", profileImage);
        setUploadProgress(0);

        updatedProfile = (await api.updateMyProfile(formData, setUploadProgress)) as User;
      }
      
      const normalizedProfile = hasNewProfileImage && updatedProfile?.profilePictureUrl
        ? {
            ...updatedProfile,
            profilePictureUrl: appendCacheBuster(updatedProfile.profilePictureUrl, Date.now()),
          }
        : updatedProfile;

      setProfile((prev) => {
        if (!prev && !updatedProfile) {
          return prev;
        }

        return {
          ...(prev || ({} as User)),
          ...(normalizedProfile || {}),
          name: normalizedProfile?.name ?? name,
          contactNumber: normalizedProfile?.contactNumber ?? phone,
        };
      });
      if (currentUser && currentUser.id === (normalizedProfile?.id || userId)) {
        manuallySetCurrentUser({
          ...currentUser,
          ...(normalizedProfile || {}),
          name: normalizedProfile?.name ?? name,
          contactNumber: normalizedProfile?.contactNumber ?? phone,
        });
      }
      setName(normalizedProfile?.name ?? name);
      setPhone(normalizedProfile?.contactNumber ?? phone);
      setOriginalName(normalizedProfile?.name ?? trimmedName);
      setOriginalPhone(normalizedProfile?.contactNumber ?? trimmedPhone);
      if (hasNewProfileImage) {
        setProfileImageVersion(Date.now());
      }
      setProfileImage(null);
      if (profileImageInputRef.current) {
        profileImageInputRef.current.value = "";
      }
      setIsEditingName(false);
      setIsEditingPhone(false);
      const successMessage = hasNewProfileImage
        ? "Profile updated successfully. Upload completed."
        : "Profile updated successfully.";
      setUpdateMessage(successMessage);
      addToast(successMessage, "success");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update profile.";
      setUpdateMessage(message);
      addToast(message, "error");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleReset = () => {
    setName(originalName);
    setPhone(originalPhone);
    setProfileImage(null);
    if (profileImageInputRef.current) {
      profileImageInputRef.current.value = "";
    }
    setUploadProgress(0);
    setIsEditingName(false);
    setIsEditingPhone(false);
    setUpdateMessage(null);
  };

  if (hasForeignProfileParam) {
    return (
      <section className="mx-auto max-w-3xl p-6">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center shadow-sm">
          <p className="text-4xl mb-2">🔒</p>
          <h1 className="text-2xl font-bold text-amber-900">Private profile access</h1>
          <p className="mt-3 text-amber-800">
            You can only view and edit your own profile for privacy and security.
          </p>
          <Link
            to="/profile"
            className="mt-5 inline-flex items-center rounded-full bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700"
          >
            Go to My Profile
          </Link>
        </div>
      </section>
    );
  }

  if (isLoading) {
    return (
      <div className="text-center p-8">
        <p>Loading profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-8">
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center p-8">
        <p>Profile not found.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl p-6 space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-6 text-white shadow-xl space-y-5">
        <div>
          <p className="text-sm uppercase tracking-wider text-white/80">Account Center ✨</p>
          <h1 className="mt-2 text-3xl font-bold">Welcome back, {profile.name || profile.username} 👋</h1>
          <p className="mt-2 text-sm text-white/90">
            Keep your details accurate so we can reach you quickly for repair updates.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/30 bg-white/15 p-4">
            <p className="text-xs uppercase tracking-wide text-blue-100">Your Reviews</p>
            <p className="mt-2 text-3xl font-bold text-white">{myReviews.length}</p>
            <p className="mt-1 text-xs text-blue-100">📝 Feedback entries submitted</p>
          </div>
          <div className="rounded-2xl border border-white/30 bg-white/15 p-4">
            <p className="text-xs uppercase tracking-wide text-yellow-100">Average Rating</p>
            <p className="mt-2 text-3xl font-bold text-white">{averageRating || "—"}</p>
            <div className="mt-1 flex items-center gap-2">
              <StarRating rating={Math.round(averageRating)} readOnly />
            </div>
          </div>
          <div className="rounded-2xl border border-white/30 bg-white/15 p-4">
            <p className="text-xs uppercase tracking-wide text-emerald-100">Member Since</p>
            <p className="mt-2 text-lg font-bold text-white">
              {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : "Unknown"}
            </p>
            <p className="mt-1 text-xs text-emerald-100">✅ Trusted account</p>
          </div>
        </div>
      </section>

      <form onSubmit={handleUpdateProfile} className="rounded-2xl border bg-white p-5 space-y-4 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900">Edit Profile ✏️</h2>
        <p><span className="font-semibold">Username:</span> {profile.username || "-"}</p>
        <p><span className="font-semibold">Email:</span> {profile.email || "-"}</p>
        <div>
          <p className="font-semibold">Current profile image:</p>
          {currentProfileImageSrc ? (
            <img
              src={currentProfileImageSrc}
              alt="Current profile"
              className="mt-2 h-24 w-24 rounded-full border object-cover"
            />
          ) : (
            <div className="mt-2 h-24 w-24 rounded-full border bg-indigo-100 text-indigo-700 flex items-center justify-center text-3xl font-semibold" aria-label="Current profile placeholder">
              {profileInitial}
            </div>
          )}
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="name" className="font-semibold block">Name:</label>
            <button
              type="button"
              onClick={() => setIsEditingName((prev) => !prev)}
              className="rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100"
            >
              ✏️ {isEditingName ? "Stop Editing" : "Edit Name"}
            </button>
          </div>
          <input
            id="name"
            type="text"
            value={name}
            disabled={!isEditingName}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border px-3 py-2 disabled:cursor-not-allowed disabled:bg-gray-100"
            placeholder="Enter your name"
          />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="phone" className="font-semibold block">Contact:</label>
            <button
              type="button"
              onClick={() => setIsEditingPhone((prev) => !prev)}
              className="rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100"
            >
              ✏️ {isEditingPhone ? "Stop Editing" : "Edit Contact"}
            </button>
          </div>
          <input
            id="phone"
            type="text"
            disabled={!isEditingPhone}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-md border px-3 py-2 disabled:cursor-not-allowed disabled:bg-gray-100"
            placeholder="Enter phone number"
          />
        </div>
        <div>
          <label htmlFor="profile-image" className="font-semibold block mb-1">Profile image:</label>
          <input
            id="profile-image"
            ref={profileImageInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const selectedFile = e.target.files?.[0] || null;
              if (!selectedFile) {
                setProfileImage(null);
                return;
              }

              const maxAllowed = MAX_PROFILE_IMAGE_SIZE_MB * 1024 * 1024;
              if (selectedFile.size > maxAllowed) {
                setProfileImage(null);
                const message = `Selected image is too large. Please choose an image under ${MAX_PROFILE_IMAGE_SIZE_MB} MB.`;
                setUpdateMessage(message);
                addToast(message, "error");
                e.target.value = "";
                return;
              }

              if (!selectedFile.type.startsWith("image/")) {
                setProfileImage(null);
                const message = "Please choose a valid image file.";
                setUpdateMessage(message);
                addToast(message, "error");
                e.target.value = "";
                return;
              }

              setUpdateMessage(null);
              setProfileImage(selectedFile);
            }}
            className="block w-full"
          />
          {profileImagePreviewUrl ? (
            <div className="mt-3">
              <p className="text-sm text-gray-600">Selected image preview:</p>
              <img
                src={profileImagePreviewUrl}
                alt="Selected profile preview"
                className="mt-2 h-24 w-24 rounded-full border object-cover"
              />
            </div>
          ) : null}
          {isUpdating && profileImage ? (
            <div className="mt-3">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-blue-100">
                <div
                  className="h-full rounded-full bg-sky-400 transition-all duration-200"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-sky-600">Uploading image: {uploadProgress}%</p>
            </div>
          ) : null}
        </div>
        {updateMessage ? (
          <p className={updateMessage.includes("successfully") ? "text-green-600" : "text-red-600"}>
            {updateMessage}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={isUpdating || !hasChanges}
            className="rounded-md bg-blue-600 px-4 py-2 text-white disabled:opacity-60"
          >
            {isUpdating ? "Saving..." : "Save Profile"}
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={isUpdating || !hasChanges}
            className="rounded-md border border-gray-300 px-4 py-2 text-gray-700 disabled:opacity-60"
          >
            Cancel Changes
          </button>
        </div>
      </form>

      <section className="rounded-2xl border bg-white p-5 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900">Recent Reviews 🌟</h2>
        {myReviews.length === 0 ? (
          <p className="mt-3 text-sm text-gray-600">You have not submitted any reviews yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {myReviews.slice(0, 3).map((review) => (
              <article key={review.id} className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-gray-900">Review for {review.targetType}</p>
                  <StarRating rating={review.rating} readOnly />
                </div>
                <p className="mt-2 text-sm text-gray-700">{review.comment || review.content || "No comment provided."}</p>
                <p className="mt-2 text-xs text-gray-500">🕒 {new Date(review.timestamp).toLocaleString()}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default ProfilePage;
