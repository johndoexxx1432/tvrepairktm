import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { useAuth } from "@/contexts/AuthContext";
import * as api from "@/services/apiService";
import { User } from "@/types";

const ProfilePage: React.FC = () => {
  const { id } = useParams();
  const { currentUser, manuallySetCurrentUser } = useAuth();
  const userId = id || currentUser?.id;
  const isSelfProfile = !id || id === currentUser?.id;

  const [profile, setProfile] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updateMessage, setUpdateMessage] = useState<string | null>(null);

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
        let data: User;

        if (isSelfProfile) {
          data = (await api.getMe()) as User;
        } else {
          const token = localStorage.getItem("token");
          const response = await fetch(`/api/users/${userId}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          });

          if (!response.ok) {
            throw new Error(`Failed to fetch profile (HTTP ${response.status}).`);
          }

          data = (await response.json()) as User;
        }

        if (isMounted) {
          setProfile(data);
          setName(data.name || "");
          setPhone(data.contactNumber || "");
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
  }, [id, isSelfProfile, userId]);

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

      if (isSelfProfile && !profileImage) {
        updatedProfile = (await api.updateMyProfile({
          name,
          contactNumber: phone,
        })) as User;
      } else {
        const token = localStorage.getItem("token");
        const formData = new FormData();
        formData.append("name", name);
        formData.append("phone", phone);
        if (profileImage) {
          formData.append("image", profileImage);
        }

        const response = await fetch(`/api/users/${userId}`, {
          method: "PUT",
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`Failed to update profile (HTTP ${response.status}).`);
        }

        try {
          updatedProfile = (await response.json()) as User;
        } catch {
          // No response body: keep existing profile and update local values.
        }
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
      setProfileImage(null);
      setUpdateMessage("Profile updated successfully.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update profile.";
      setUpdateMessage(message);
    } finally {
      setIsUpdating(false);
    }
  };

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
    <div className="mx-auto max-w-2xl p-6">
       <h1 className="text-2xl font-bold mb-4">Profile</h1>
      <form onSubmit={handleUpdateProfile} className="rounded-lg border bg-white p-4 space-y-4">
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
        <button
          type="submit"
          disabled={isUpdating}
          className="rounded-md bg-blue-600 px-4 py-2 text-white disabled:opacity-60"
        >
          {isUpdating ? "Updating..." : "Update Profile"}
        </button>
      </form>
    </div>
  );
};

export default ProfilePage;
