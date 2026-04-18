import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import StarRating from "@/components/StarRating";
import * as api from "@/services/apiService";
import { User } from "@/types";

const ProfilePage: React.FC = () => {
  const { id } = useParams();
  const { currentUser, manuallySetCurrentUser } = useAuth();
  const { reviews } = useData();
  const hasForeignProfileParam = Boolean(id && id !== currentUser?.id);
  const userId = currentUser?.id;

  const [profile, setProfile] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [originalName, setOriginalName] = useState("");
  const [phone, setPhone] = useState("");
  const [originalPhone, setOriginalPhone] = useState("");
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updateMessage, setUpdateMessage] = useState<string | null>(null);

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
      setUpdateMessage("No user selected.");
      return;
    }

    setIsUpdating(true);
    setUpdateMessage(null);

    try {
      let updatedProfile: User | null = null;
      const trimmedName = name.trim();
      const trimmedPhone = phone.trim();

      if (!trimmedName) {
        throw new Error("Name is required.");
      }

      if (!profileImage) {
        updatedProfile = (await api.updateMyProfile({
          name: trimmedName,
          contactNumber: trimmedPhone,
        })) as User;
      } else {
        const token = localStorage.getItem("token");
        const formData = new FormData();
        formData.append("name", trimmedName);
        formData.append("phone", trimmedPhone);
        formData.append("image", profileImage);

        const response = await fetch(`/api/users/${userId}`, {
          method: "PUT",
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`Failed to update profile (HTTP ${response.status}).`);
        }

        updatedProfile = (await response.json()) as User;
      }

      setProfile((prev) => {
        if (!prev && !updatedProfile) {
          return prev;
        }

        return {
          ...(prev || ({} as User)),
          ...(updatedProfile || {}),
          name: updatedProfile?.name ?? name,
          contactNumber: updatedProfile?.contactNumber ?? phone,
        };
      });
      if (currentUser && currentUser.id === (updatedProfile?.id || userId)) {
        manuallySetCurrentUser({
          ...currentUser,
          ...(updatedProfile || {}),
          name: updatedProfile?.name ?? name,
          contactNumber: updatedProfile?.contactNumber ?? phone,
        });
      }
      setName(updatedProfile?.name ?? name);
      setPhone(updatedProfile?.contactNumber ?? phone);
      setOriginalName(updatedProfile?.name ?? trimmedName);
      setOriginalPhone(updatedProfile?.contactNumber ?? trimmedPhone);
      setProfileImage(null);
      setUpdateMessage("Profile updated successfully.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update profile.";
      setUpdateMessage(message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleReset = () => {
    setName(originalName);
    setPhone(originalPhone);
    setProfileImage(null);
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
      <section className="rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-6 text-white shadow-xl">
        <p className="text-sm uppercase tracking-wider text-white/80">Account Center ✨</p>
        <h1 className="mt-2 text-3xl font-bold">Welcome back, {profile.name || profile.username} 👋</h1>
        <p className="mt-2 text-sm text-white/90">
          Keep your details accurate so we can reach you quickly for repair updates.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
          <p className="text-xs uppercase tracking-wide text-blue-700">Your Reviews</p>
          <p className="mt-2 text-3xl font-bold text-blue-900">{myReviews.length}</p>
          <p className="mt-1 text-xs text-blue-700">📝 Feedback entries submitted</p>
        </div>
        <div className="rounded-2xl border border-yellow-100 bg-yellow-50 p-4">
          <p className="text-xs uppercase tracking-wide text-yellow-700">Average Rating</p>
          <p className="mt-2 text-3xl font-bold text-yellow-900">{averageRating || "—"}</p>
          <div className="mt-1 flex items-center gap-2">
            <StarRating rating={Math.round(averageRating)} readOnly />
          </div>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
          <p className="text-xs uppercase tracking-wide text-emerald-700">Member Since</p>
          <p className="mt-2 text-lg font-bold text-emerald-900">
            {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : "Unknown"}
          </p>
          <p className="mt-1 text-xs text-emerald-700">✅ Trusted account</p>
        </div>
      </section>

      <form onSubmit={handleUpdateProfile} className="rounded-2xl border bg-white p-5 space-y-4 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900">Edit Profile ✏️</h2>
        <p><span className="font-semibold">Username:</span> {profile.username || "-"}</p>
        <p><span className="font-semibold">Email:</span> {profile.email || "-"}</p>
        <div>
          <label htmlFor="name" className="font-semibold block mb-1">Name:</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border px-3 py-2"
            placeholder="Enter your name"
          />
        </div>
        <div>
          <label htmlFor="phone" className="font-semibold block mb-1">Contact:</label>
          <input
            id="phone"
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-md border px-3 py-2"
            placeholder="Enter phone number"
          />
        </div>
        <div>
          <label htmlFor="profile-image" className="font-semibold block mb-1">Profile image:</label>
          <input
            id="profile-image"
            type="file"
            accept="image/*"
            onChange={(e) => setProfileImage(e.target.files?.[0] || null)}
            className="block w-full"
          />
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
