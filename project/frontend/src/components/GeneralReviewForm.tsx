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
import { useData } from "@/contexts/DataContext";
import {
  DraftRestoredNotice,
  usePersistentDraft,
} from "../utils/usePersistentDraft";

interface GeneralReviewFormProps {
  onSubmitSuccess: () => void;
}

const reviewSubjects = [
  "Website Experience",
  "Customer Service",
  "Repair Quality",
  "Product Quality",
  "Overall Satisfaction",
];

const GeneralReviewForm: React.FC<GeneralReviewFormProps> = ({
  onSubmitSuccess,
}) => {
  const { currentUser } = useAuth();
  const { addToast } = useToast();
  const { submitReview } = useData();

  const [formData, setFormData] = useState({
    subject: reviewSubjects[0],
    comment: "",
    rating: 0,
    guestName: "",
    guestEmail: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const reviewDraft = usePersistentDraft(
    "client:general-review",
    formData,
    setFormData,
    {
      isEmpty: (draft) =>
        !draft.comment.trim() &&
        !draft.guestName.trim() &&
        !draft.guestEmail.trim() &&
        draft.rating === 0 &&
        draft.subject === reviewSubjects[0],
    },
  );

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRatingChange = (newRating: number) => {
    setFormData((prev) => ({ ...prev, rating: newRating }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (formData.rating === 0) {
      addToast("Please select a star rating.", "warning");
      return;
    }
    if (
      !currentUser &&
      (!formData.guestName.trim() || !formData.guestEmail.trim())
    ) {
      addToast("Name and email are required for guest reviews.", "warning");
      return;
    }

    setIsSubmitting(true);
    const finalReviewData = {
      targetId: formData.subject.toLowerCase().replace(/\s+/g, "-"),
      targetType: "general" as ReviewTarget,
      subject: formData.subject,
      userId: currentUser?.id || GUEST_USER_ID,
      authorName: currentUser?.name || formData.guestName,
      authorEmail: currentUser?.email || formData.guestEmail,
      rating: formData.rating,
      comment: formData.comment,
    };

    const success = await submitReview(finalReviewData as any);
    if (success) {
      onSubmitSuccess();
      setFormData({
        subject: reviewSubjects[0],
        comment: "",
        rating: 0,
        guestName: "",
        guestEmail: "",
      });
      reviewDraft.clearDraft();
    }
    setIsSubmitting(false);
  };

  const inputStyle =
    "mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-800";
  const labelStyle = "block text-sm font-medium text-gray-700";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <DraftRestoredNotice
        restored={reviewDraft.restored}
        onClear={reviewDraft.clearDraft}
      />
      {!currentUser && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="guestName" className={labelStyle}>
              Your Name *
            </label>
            <input
              type="text"
              name="guestName"
              id="guestName"
              value={formData.guestName}
              onChange={handleChange}
              required
              className={inputStyle}
            />
          </div>
          <div>
            <label htmlFor="guestEmail" className={labelStyle}>
              Your Email *
            </label>
            <input
              type="email"
              name="guestEmail"
              id="guestEmail"
              value={formData.guestEmail}
              onChange={handleChange}
              required
              className={inputStyle}
            />
          </div>
        </div>
      )}
      <div>
        <label htmlFor="subject" className={labelStyle}>
          What is your review about?
        </label>
        <select
          name="subject"
          id="subject"
          value={formData.subject}
          onChange={handleChange}
          className={inputStyle}
        >
          {reviewSubjects.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="rating" className={`${labelStyle} mb-2`}>
          Your Rating *
        </label>
        <StarRating
          rating={formData.rating}
          onRatingChange={handleRatingChange}
        />
      </div>
      <div>
        <label htmlFor="comment" className={labelStyle}>
          Your Comments
        </label>
        <textarea
          name="comment"
          id="comment"
          value={formData.comment}
          onChange={handleChange}
          rows={4}
          placeholder="Tell us more about your experience..."
          className={inputStyle}
        />
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-md shadow-sm transition duration-150 ease-in-out disabled:opacity-50 text-base"
      >
        {isSubmitting ? "Submitting..." : "Submit Review"}
      </button>
    </form>
  );
};

export default GeneralReviewForm;
