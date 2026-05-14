import React, {
  useEffect,
  useState,
  useCallback,
  useContext,
  createContext,
} from "react";

import { useAuth } from "@/contexts/AuthContext";
import { ReviewTarget } from "../types";
import StarRating from "./StarRating";
import { GUEST_USER_ID } from "../constants";
import { useToast } from "@/contexts/ToastContext";
import Modal from "./Modal";
import { useData } from "@/contexts/DataContext";
import {
  DraftRestoredNotice,
  usePersistentDraft,
} from "../utils/usePersistentDraft";

interface ReviewFormProps {
  targetId: string;
  targetType: ReviewTarget;
  onSubmitSuccess: () => void;
}

const ReviewForm: React.FC<ReviewFormProps> = ({
  targetId,
  targetType,
  onSubmitSuccess,
}) => {
  const { currentUser } = useAuth();
  const { addToast } = useToast();
  const { submitReview } = useData();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGuestModalOpen, setIsGuestModalOpen] = useState(false);
  const [pendingRating, setPendingRating] = useState<number | null>(null);
  const [guestInfo, setGuestInfo] = useState({ name: "", email: "" });
  const guestDraft = usePersistentDraft(
    `client:star-review:${targetType}:${targetId}`,
    guestInfo,
    setGuestInfo,
    {
      enabled: isGuestModalOpen,
      isEmpty: (draft) => !draft.name.trim() && !draft.email.trim(),
    },
  );

  const submitRating = async (
    ratingToSubmit: number,
    guestName?: string,
    guestEmail?: string,
  ) => {
    setIsSubmitting(true);
    const reviewData = {
      targetId,
      targetType,
      userId: currentUser?.id || GUEST_USER_ID,
      authorName: currentUser?.name || guestName || "Anonymous",
      authorEmail: currentUser?.email || guestEmail,
      rating: ratingToSubmit,
      comment: "", // Star-only reviews have no comment
    };
    const success = await submitReview(reviewData as any);
    if (success) {
      onSubmitSuccess();
      addToast("Thank you for your rating!", "success");
    }
    setIsSubmitting(false);
  };

  const handleRatingChange = (newRating: number) => {
    if (isSubmitting) return;

    if (currentUser) {
      submitRating(newRating);
    } else {
      setPendingRating(newRating);
      setIsGuestModalOpen(true);
    }
  };

  const handleGuestInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pendingRating && guestInfo.name && guestInfo.email) {
      submitRating(pendingRating, guestInfo.name, guestInfo.email);
      setIsGuestModalOpen(false);
      setGuestInfo({ name: "", email: "" });
      guestDraft.clearDraft();
      setPendingRating(null);
    } else {
      addToast("Please enter your name and email.", "warning");
    }
  };

  return (
    <>
      <div className="flex flex-col items-center p-4">
        <p className="font-semibold text-gray-700 mb-2">Rate this:</p>
        <StarRating rating={0} onRatingChange={handleRatingChange} />
        <p className="text-xs text-gray-500 mt-2 text-center">
          Click a star to submit your rating.
        </p>
      </div>

      <Modal
        isOpen={isGuestModalOpen}
        onClose={() => {
          setIsGuestModalOpen(false);
          setPendingRating(null);
        }}
        title="Enter Your Details"
      >
        <form onSubmit={handleGuestInfoSubmit} className="space-y-4">
          <DraftRestoredNotice
            restored={guestDraft.restored}
            onClear={guestDraft.clearDraft}
          />
          <p className="text-sm text-gray-600">
            Please provide your name and email to leave a rating.
          </p>
          <div>
            <label className="text-sm font-medium">Name</label>
            <input
              type="text"
              value={guestInfo.name}
              onChange={(e) =>
                setGuestInfo({ ...guestInfo, name: e.target.value })
              }
              required
              className="w-full p-2 border rounded-md mt-1"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Email</label>
            <input
              type="email"
              value={guestInfo.email}
              onChange={(e) =>
                setGuestInfo({ ...guestInfo, email: e.target.value })
              }
              required
              className="w-full p-2 border rounded-md mt-1"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-indigo-600 text-white p-2 rounded-md hover:bg-indigo-700 disabled:opacity-50"
          >
            {isSubmitting ? "Submitting..." : "Submit Rating"}
          </button>
        </form>
      </Modal>
    </>
  );
};

export default ReviewForm;
