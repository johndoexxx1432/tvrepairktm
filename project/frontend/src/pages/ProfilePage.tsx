import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { useAuth } from "@/contexts/AuthContext";
import { User } from "@/types";

const ProfilePage: React.FC = () => {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const userId = id || currentUser?.id;

  const [profile, setProfile] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        const token = localStorage.getItem("token");
        const response = await fetch(`/api/users/${userId}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch profile (HTTP ${response.status}).`);
        }

        const data = (await response.json()) as User;
        if (isMounted) {
          setProfile(data);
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
  }, [id, userId]);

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
      <div className="rounded-lg border bg-white p-4 space-y-2">
        <p><span className="font-semibold">Name:</span> {profile.name || "-"}</p>
        <p><span className="font-semibold">Username:</span> {profile.username || "-"}</p>
        <p><span className="font-semibold">Email:</span> {profile.email || "-"}</p>
        <p><span className="font-semibold">Contact:</span> {profile.contactNumber || "-"}</p>
      </div>
    </div>
  );
};

export default ProfilePage;
