import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  ChangeEvent,
  FormEvent,
} from "react";
import { RepairRequest, TVType } from "../types";
import { useData } from "@/contexts/DataContext";
import { useAuth } from "@/contexts/AuthContext";
import { GUEST_USER_ID } from "../constants";
import { useToast } from "@/contexts/ToastContext";
import { uploadToCloudinary } from "../utils/cloudinaryUploader";
import type { Coordinates } from "./LocationPicker";
import { DraftRestoredNotice, usePersistentDraft } from "../utils/usePersistentDraft";

interface RepairRequestFormProps {
  onSuccess?: (request: RepairRequest) => void;
}

const LocationPicker = React.lazy(() => import("./LocationPicker"));
const MAX_REPAIR_IMAGES = 3;

type Step = 1 | 2 | 3;

const popularBrands = [
  "Samsung",
  "LG",
  "Sony",
  "TCL",
  "Hisense",
  "Mi / Xiaomi",
  "Panasonic",
  "Philips",
  "CG",
  "Other",
];

const tvTypeOptions = [
  { label: "LED", value: TVType.LED },
  { label: "Smart TV", value: TVType.OTHER },
  { label: "Android TV", value: TVType.OTHER },
  { label: "OLED", value: TVType.OLED },
  { label: "LCD", value: TVType.LCD },
  { label: "Plasma", value: TVType.PLASMA },
  { label: "Other", value: TVType.OTHER },
];

const problemExamples = [
  "Screen not showing picture",
  "TV turns on but no sound",
  "Broken display",
  "Backlight problem",
  "Lines on screen",
];

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : undefined;

const RepairRequestForm: React.FC<RepairRequestFormProps> = ({ onSuccess }) => {
  const { currentUser } = useAuth();
  const { addRepairRequest } = useData();
  const { addToast } = useToast();

  const initialFormData = useMemo(
    () => ({
      userName: "",
      customerEmail: "",
      tvType: TVType.LED,
      brand: "",
      model: "",
      issueDescription: "",
      preferredPickupTime: "",
      pickupAddress: "",
      contactNumber: "",
      notificationPreference: "whatsapp" as "email" | "whatsapp",
      notifyOnUpdates: true,
      deliveryOption: "pickup" as "pickup" | "delivery-requested",
      pickupCoordinates: undefined as Coordinates | undefined,
    }),
    [],
  );

  const [formData, setFormData] = useState(initialFormData);
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [issueImageFiles, setIssueImageFiles] = useState<File[]>([]);
  const [issueImagePreviews, setIssueImagePreviews] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [isConfirmingSubmit, setIsConfirmingSubmit] = useState(false);
  const [isPickingLocation, setIsPickingLocation] = useState(false);
  const [successfulRequest, setSuccessfulRequest] = useState<RepairRequest | null>(null);

  const repairDraft = usePersistentDraft(
    `client:repair-request:${currentUser?.id || "guest"}`,
    formData,
    setFormData,
    {
      fileNotice: "Local image files are not saved; please reselect photos after refresh.",
      isEmpty: (draft) =>
        !draft.brand.trim() &&
        !draft.issueDescription.trim() &&
        !draft.contactNumber.trim() &&
        !draft.userName.trim(),
    },
  );

  useEffect(() => {
    if (currentUser?.name) {
      setFormData((prev) => ({ ...prev, userName: currentUser.name || "" }));
    }
    if (currentUser?.contactNumber) {
      setFormData((prev) => ({
        ...prev,
        contactNumber: currentUser.contactNumber || "",
      }));
    }
    if (currentUser?.email) {
      setFormData((prev) => ({
        ...prev,
        customerEmail: currentUser.email || "",
      }));
    }
  }, [currentUser]);

  useEffect(() => {
    if (formData.deliveryOption === "pickup") {
      setShowLocationPicker(false);
      setIsPickingLocation(false);
    }
  }, [formData.deliveryOption]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePickupAddressChange = useCallback((pickupAddress: string) => {
    setFormData((prev) => ({ ...prev, pickupAddress }));
  }, []);

  const handlePickupCoordinatesChange = useCallback(
    (pickupCoordinates: Coordinates | undefined) => {
      setFormData((prev) => ({ ...prev, pickupCoordinates }));
    },
    [],
  );

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (selectedFiles.length === 0) return;

    const remainingSlots = MAX_REPAIR_IMAGES - issueImageFiles.length;
    if (remainingSlots <= 0) {
      addToast(`You can upload a maximum of ${MAX_REPAIR_IMAGES} images.`, "warning");
      event.target.value = "";
      return;
    }

    const validImages = selectedFiles
      .filter((file) => file.type.startsWith("image/"))
      .slice(0, remainingSlots);

    if (validImages.length < selectedFiles.length) {
      addToast(`Only images are accepted, with up to ${MAX_REPAIR_IMAGES} photos total.`, "warning");
    }

    setIssueImageFiles((prevFiles) => [...prevFiles, ...validImages]);
    validImages.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setIssueImagePreviews((prevPreviews) => [
          ...prevPreviews,
          reader.result as string,
        ]);
      };
      reader.readAsDataURL(file);
    });

    event.target.value = "";
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setIssueImageFiles((prevFiles) =>
      prevFiles.filter((_, index) => index !== indexToRemove),
    );
    setIssueImagePreviews((prevPreviews) =>
      prevPreviews.filter((_, index) => index !== indexToRemove),
    );
  };

  const validateStep = (step: Step) => {
    if (step === 1) {
      if (!formData.brand.trim()) {
        addToast("TV brand is required.", "error");
        return false;
      }
      if (!formData.issueDescription.trim()) {
        addToast("Please describe the TV problem.", "error");
        return false;
      }
    }

    if (step === 2) {
      if (!formData.userName.trim()) {
        addToast("Full name is required.", "error");
        return false;
      }
      if (!formData.contactNumber.trim()) {
        addToast("Phone number is required.", "error");
        return false;
      }
      if (
        formData.customerEmail.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customerEmail.trim())
      ) {
        addToast("Please enter a valid email address or leave it blank.", "error");
        return false;
      }
    }

    if (step === 3 && formData.deliveryOption === "delivery-requested") {
      if (!formData.pickupAddress.trim()) {
        addToast("Pickup address is required only when pickup/home service is selected.", "error");
        return false;
      }
    }

    return true;
  };

  const goToNextStep = () => {
    if (!validateStep(currentStep)) return;
    setCurrentStep((step) => Math.min(step + 1, 3) as Step);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goToPreviousStep = () => {
    setCurrentStep((step) => Math.max(step - 1, 1) as Step);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const isBusy = isSubmitting || isUploadingImages;

  const submitRepairRequest = async () => {
    if (isBusy) return;
    setIsSubmitting(true);

    try {
      const currentUserId = currentUser ? currentUser.id : GUEST_USER_ID;
      if (!currentUser) {
        addToast("Submitting as a guest. Save the ticket number to track your repair.", "info");
      }

      const uploadedCloudinaryUrls: string[] = [];

      if (issueImageFiles.length > 0) {
        setIsUploadingImages(true);
        for (const file of issueImageFiles) {
          try {
            const cloudinaryUrl = await uploadToCloudinary(file, "image");
            uploadedCloudinaryUrls.push(cloudinaryUrl);
          } catch (error) {
            const errorMessage = getErrorMessage(error);
            addToast(
              `Photo ${file.name} could not upload${errorMessage ? `: ${errorMessage}` : ""}. We will still create your request.`,
              "warning",
            );
          }
        }
        setIsUploadingImages(false);
      }

      const needsPickup = formData.deliveryOption === "delivery-requested";
      const trimmedAddress = formData.pickupAddress.trim();
      const requestData = {
        userId: currentUserId,
        userName: formData.userName.trim(),
        customerEmail: formData.customerEmail.trim() || undefined,
        tvType: formData.tvType,
        brand: formData.brand.trim(),
        model: formData.model.trim() || undefined,
        issueDescription: formData.issueDescription.trim(),
        issueImageUrls: uploadedCloudinaryUrls,
        preferredPickupTime: needsPickup && formData.preferredPickupTime
          ? new Date(formData.preferredPickupTime).toISOString()
          : undefined,
        pickupAddress: trimmedAddress || undefined,
        pickupCoordinates: needsPickup ? formData.pickupCoordinates : undefined,
        contactNumber: formData.contactNumber.trim(),
        notificationPreference: (formData.customerEmail.trim() ? "email" : "whatsapp") as "email" | "whatsapp",
        notifyOnUpdates: true,
        deliveryOption: formData.deliveryOption,
        deliveryCharge: undefined,
        isPublic: false,
        customerFeedback: "",
      };

      const result = await addRepairRequest(requestData);
      if (result) {
        setSuccessfulRequest(result);
        setFormData({
          ...initialFormData,
          userName: currentUser?.name || "",
          customerEmail: currentUser?.email || "",
          contactNumber: currentUser?.contactNumber || "",
        });
        setIssueImageFiles([]);
        setIssueImagePreviews([]);
        repairDraft.clearDraft();
        window.setTimeout(() => onSuccess?.(result), 1200);
      }
    } finally {
      setIsSubmitting(false);
      setIsUploadingImages(false);
      setIsConfirmingSubmit(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isBusy || isConfirmingSubmit) return;
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) return;
    setIsConfirmingSubmit(true);
  };

  const stepTitles = ["TV info", "Contact", "Service"];

  if (successfulRequest) {
    const ticket = successfulRequest.ticketNo || successfulRequest.id;
    return (
      <div className="min-h-screen bg-slate-100 px-4 py-8 text-gray-900 sm:px-6">
        <div className="mx-auto max-w-2xl rounded-[2rem] bg-white p-6 text-center shadow-sm sm:p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl">
            ✓
          </div>
          <h1 className="mt-5 text-2xl font-bold text-gray-950 sm:text-3xl">
            Repair request submitted
          </h1>
          <p className="mt-3 text-gray-600">
            Your ticket number is <span className="font-bold text-indigo-700">{ticket}</span>.
          </p>
          <div className="mt-5 rounded-2xl bg-indigo-50 p-4 text-left text-sm text-indigo-900">
            <p className="font-bold">Next steps</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Our team will call or message you shortly.</li>
              <li>Use the ticket number to track repair progress.</li>
              <li>You will be redirected to tracking automatically.</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-slate-100 text-gray-900">
      <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] bg-white px-5 py-5 shadow-sm sm:px-7">
          <p className="text-sm font-semibold text-indigo-600">TV Repair Kathmandu</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            Book a TV repair in under 1 minute
          </h1>
          <p className="mt-2 text-sm text-gray-600 sm:text-base">
            Only the essentials: TV problem, your phone number, and service choice.
          </p>
        </div>

        <DraftRestoredNotice
          restored={repairDraft.restored}
          onClear={repairDraft.clearDraft}
        />

        <div className="my-5 grid grid-cols-3 gap-2">
          {stepTitles.map((title, index) => {
            const step = (index + 1) as Step;
            const active = step === currentStep;
            const complete = step < currentStep;
            return (
              <div
                key={title}
                className={`rounded-2xl px-3 py-3 text-center text-sm font-bold ${
                  active || complete ? "bg-indigo-600 text-white" : "bg-white text-gray-500"
                }`}
              >
                <span className="block text-xs opacity-80">Step {step}</span>
                {title}
              </div>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {currentStep === 1 && (
            <section className="rounded-[2rem] bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-xl font-bold text-gray-950">1. TV information</h2>
              <p className="mt-1 text-sm text-gray-500">Tell us what TV it is and what happened.</p>

              <div className="mt-5 space-y-4">
                <div>
                  <label htmlFor="brand" className="text-sm font-bold text-gray-800">
                    TV brand <span className="text-red-500">*</span>
                  </label>
                  <input
                    list="tv-brand-options"
                    type="text"
                    name="brand"
                    id="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    placeholder="Search or type brand, e.g. Samsung"
                    required
                    className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-4 text-base text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                  <datalist id="tv-brand-options">
                    {popularBrands.map((brand) => (
                      <option key={brand} value={brand} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label htmlFor="tvType" className="text-sm font-bold text-gray-800">
                    TV type/category
                  </label>
                  <select
                    name="tvType"
                    id="tvType"
                    value={formData.tvType}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-4 text-base text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    {tvTypeOptions.map((option) => (
                      <option key={option.label} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="issueDescription" className="text-sm font-bold text-gray-800">
                    Problem description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="issueDescription"
                    id="issueDescription"
                    value={formData.issueDescription}
                    onChange={handleChange}
                    required
                    rows={4}
                    placeholder="Example: Screen not showing picture, TV turns on but no sound, broken display..."
                    className="mt-2 w-full resize-none rounded-2xl border border-gray-200 bg-white px-4 py-4 text-base text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    {problemExamples.map((example) => (
                      <button
                        key={example}
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({ ...prev, issueDescription: example }))
                        }
                        className="rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700"
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-800">
                    Photo <span className="font-medium text-gray-400">optional</span>
                  </label>
                  <label className="mt-2 flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/50 p-4 text-center text-sm font-semibold text-indigo-700">
                    <span>Add up to {MAX_REPAIR_IMAGES} photos</span>
                    <span className="mt-1 text-xs font-normal text-indigo-500">Photos help us diagnose faster, but are not required.</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileChange}
                      disabled={isBusy}
                      className="sr-only"
                    />
                  </label>
                  {issueImagePreviews.length > 0 && (
                    <div className="mt-3 grid grid-cols-3 gap-3">
                      {issueImagePreviews.map((src, index) => (
                        <div key={`${src}-${index}`} className="relative overflow-hidden rounded-2xl border border-gray-200">
                          <img src={src} alt={`TV issue ${index + 1}`} className="h-24 w-full object-cover" />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(index)}
                            className="absolute right-1 top-1 rounded-full bg-black/70 px-2 py-1 text-xs font-bold text-white"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {currentStep === 2 && (
            <section className="rounded-[2rem] bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-xl font-bold text-gray-950">2. Customer contact</h2>
              <p className="mt-1 text-sm text-gray-500">We only need your name and phone number.</p>

              <div className="mt-5 space-y-4">
                <div>
                  <label htmlFor="userName" className="text-sm font-bold text-gray-800">
                    Full name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="userName"
                    id="userName"
                    value={formData.userName}
                    onChange={handleChange}
                    required
                    placeholder="Your name"
                    className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-4 text-base text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
                <div>
                  <label htmlFor="contactNumber" className="text-sm font-bold text-gray-800">
                    Phone number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="contactNumber"
                    id="contactNumber"
                    value={formData.contactNumber}
                    onChange={handleChange}
                    required
                    placeholder="98XXXXXXXX"
                    className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-4 text-base text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
                <div>
                  <label htmlFor="customerEmail" className="text-sm font-bold text-gray-800">
                    Email <span className="font-medium text-gray-400">optional</span>
                  </label>
                  <input
                    type="email"
                    name="customerEmail"
                    id="customerEmail"
                    value={formData.customerEmail}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-4 text-base text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>
            </section>
          )}

          {currentStep === 3 && (
            <section className="rounded-[2rem] bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-xl font-bold text-gray-950">3. Do you need delivery?</h2>
              <p className="mt-1 text-sm text-gray-500">Choose the easiest way to get service.</p>

              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className={`flex min-h-24 cursor-pointer items-center gap-3 rounded-2xl border p-4 ${formData.deliveryOption === "pickup" ? "border-indigo-500 bg-indigo-50" : "border-gray-200 bg-white"}`}>
                    <input
                      type="radio"
                      name="deliveryOption"
                      value="pickup"
                      checked={formData.deliveryOption === "pickup"}
                      onChange={handleChange}
                      className="h-5 w-5 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>
                      <span className="block font-bold text-gray-900">No</span>
                      <span className="text-sm text-gray-500">No address needed. Submit immediately.</span>
                    </span>
                  </label>
                  <label className={`flex min-h-24 cursor-pointer items-center gap-3 rounded-2xl border p-4 ${formData.deliveryOption === "delivery-requested" ? "border-indigo-500 bg-indigo-50" : "border-gray-200 bg-white"}`}>
                    <input
                      type="radio"
                      name="deliveryOption"
                      value="delivery-requested"
                      checked={formData.deliveryOption === "delivery-requested"}
                      onChange={handleChange}
                      className="h-5 w-5 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>
                      <span className="block font-bold text-gray-900">Yes</span>
                      <span className="text-sm text-gray-500">Add address and optional time.</span>
                    </span>
                  </label>
                </div>

                {formData.deliveryOption === "delivery-requested" && (
                  <div className="space-y-4 rounded-2xl bg-slate-50 p-4">
                    <div>
                      <label htmlFor="pickupAddress" className="text-sm font-bold text-gray-800">
                        Pickup address <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="pickupAddress"
                        id="pickupAddress"
                        value={formData.pickupAddress}
                        onChange={handleChange}
                        required
                        placeholder="Area, landmark, or full address"
                        className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-4 text-base text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>
                    <div>
                      <label htmlFor="preferredPickupTime" className="text-sm font-bold text-gray-800">
                        Preferred pickup time <span className="font-medium text-gray-400">optional</span>
                      </label>
                      <input
                        type="datetime-local"
                        name="preferredPickupTime"
                        id="preferredPickupTime"
                        value={formData.preferredPickupTime}
                        onChange={handleChange}
                        className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-4 text-base text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowLocationPicker((value) => !value)}
                      className="w-full rounded-2xl border border-indigo-200 bg-white px-4 py-3 text-sm font-bold text-indigo-700"
                    >
                      {showLocationPicker ? "Hide optional map" : "Optional: choose location on map"}
                    </button>
                    {showLocationPicker && (
                      <Suspense
                        fallback={
                          <div className="rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/60 p-4 text-sm font-semibold text-indigo-700">
                            Loading optional map...
                          </div>
                        }
                      >
                        <LocationPicker
                          pickupAddress={formData.pickupAddress}
                          pickupCoordinates={formData.pickupCoordinates}
                          onAddressChange={handlePickupAddressChange}
                          onCoordinatesChange={handlePickupCoordinatesChange}
                          onLoadingChange={setIsPickingLocation}
                          disabled={isBusy}
                        />
                      </Suspense>
                    )}
                    {isPickingLocation && (
                      <p className="text-xs text-indigo-600">Finding location in the optional map. You can still submit if the address is entered.</p>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}

          <div className="sticky bottom-0 -mx-4 bg-slate-100/95 px-4 py-4 backdrop-blur sm:static sm:mx-0 sm:bg-transparent sm:px-0">
            <div className="flex gap-3">
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={goToPreviousStep}
                  disabled={isBusy}
                  className="w-1/3 rounded-2xl border border-gray-300 bg-white px-4 py-4 text-base font-bold text-gray-700 disabled:opacity-60"
                >
                  Back
                </button>
              )}
              {currentStep < 3 ? (
                <button
                  type="button"
                  onClick={goToNextStep}
                  className="flex-1 rounded-2xl bg-indigo-600 px-5 py-4 text-base font-bold text-white shadow-lg transition hover:bg-indigo-700"
                >
                  Continue
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isBusy}
                  className="flex-1 rounded-2xl bg-indigo-600 px-5 py-4 text-base font-bold text-white shadow-lg transition hover:bg-indigo-700 disabled:opacity-60 sm:text-lg"
                >
                  {isUploadingImages ? "Uploading photos..." : isSubmitting ? "Submitting..." : "Submit repair request"}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
      {isConfirmingSubmit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <h3 className="text-lg font-bold text-gray-900">Confirm repair request</h3>
            <p className="mt-2 text-sm text-gray-600">Are you sure you want to submit this repair request?</p>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setIsConfirmingSubmit(false)} disabled={isBusy} className="rounded-xl border px-4 py-2 text-sm font-semibold">Cancel</button>
              <button type="button" onClick={submitRepairRequest} disabled={isBusy} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{isBusy ? "Submitting..." : "Confirm"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RepairRequestForm;
