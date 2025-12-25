import React, { useEffect, useState, ChangeEvent, FormEvent } from "react";
import { RepairRequest, TVType } from "../types";
import { useData } from "@/contexts/DataContext";
import { useAuth } from "@/contexts/AuthContext";
import { TV_TYPES_OPTIONS, GUEST_USER_ID } from "../constants";
import { useToast } from "@/contexts/ToastContext";
import { uploadToCloudinary } from "../utils/cloudinaryUploader"; 

interface RepairRequestFormProps {
  onSuccess?: (request: RepairRequest) => void;
}

const MAX_REPAIR_IMAGES = 3; // Define a maximum number of images

const RepairRequestForm: React.FC<RepairRequestFormProps> = ({ onSuccess }) => {
  const { currentUser } = useAuth();
  const { addRepairRequest } = useData();
  const { addToast } = useToast();

  const initialFormData = {
    userName: "",
    tvType: TVType.LED,
    brand: "",
    model: "",
    issueDescription: "",
    preferredPickupTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
    pickupAddress: "",
    contactNumber: "",
    deliveryOption: "pickup" as "pickup" | "delivery-requested",
    pickupCoordinates: undefined as { latitude: number; longitude: number; } | undefined,
  };

  const [formData, setFormData] = useState(initialFormData);
  const [issueImageFiles, setIssueImageFiles] = useState<File[]>([]);
  const [issueImagePreviews, setIssueImagePreviews] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  useEffect(() => {
    if (currentUser?.name) {
      setFormData(prev => ({ ...prev, userName: currentUser.name || "" }));
    }
    if (currentUser?.contactNumber) {
      setFormData(prev => ({ ...prev, contactNumber: currentUser.contactNumber || ""}));
    }
  }, [currentUser]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (issueImageFiles.length >= MAX_REPAIR_IMAGES) {
        addToast(`You can upload a maximum of ${MAX_REPAIR_IMAGES} images.`, "warning");
        event.target.value = "";
        return;
      }
      if (!file.type.startsWith("image/")) {
        addToast("Invalid file type. Please select an image.", "error");
        event.target.value = "";
        return;
      }

      setIssueImageFiles(prevFiles => [...prevFiles, file]);
      const reader = new FileReader();
      reader.onloadend = () => {
        setIssueImagePreviews(prevPreviews => [...prevPreviews, reader.result as string]);
      };
      reader.readAsDataURL(file);
      event.target.value = ""; // Clear the input after selection
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setIssueImageFiles(prevFiles => prevFiles.filter((_, index) => index !== indexToRemove));
    setIssueImagePreviews(prevPreviews => {
      const newPreviews = prevPreviews.filter((_, index) => index !== indexToRemove);
      if (prevPreviews[indexToRemove]?.startsWith("blob:")) {
        URL.revokeObjectURL(prevPreviews[indexToRemove]);
      }
      return newPreviews;
    });
  };


  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      addToast("Geolocation is not supported by your browser.", "warning");
      return;
    }
    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setFormData(prev => ({
          ...prev,
          pickupCoordinates: { latitude, longitude },
          pickupAddress: `Lat: ${latitude.toFixed(5)}, Lon: ${longitude.toFixed(5)} (Please add street/landmark if possible)`
        }));
        addToast("Location fetched. Please verify the address.", "success");
        setIsGettingLocation(false);
      },
      (error) => {
        addToast(`Could not get location: ${error.message}`, "error");
        setIsGettingLocation(false);
      }
    );
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const currentUserId = currentUser ? currentUser.id : GUEST_USER_ID;
      if (!currentUser) {
          addToast("Submitting as a guest. Please track your request using the ID you receive.", "info");
      }

      const uploadedCloudinaryUrls: string[] = [];
      let someUploadFailed = false;

      if (issueImageFiles.length > 0) {
          setIsUploadingImages(true);
          for (const file of issueImageFiles) {
              try {
              const cloudinaryUrl = await uploadToCloudinary(file, "image");
              uploadedCloudinaryUrls.push(cloudinaryUrl);
              } catch (error: any) {
              addToast(`Failed to upload image ${file.name}: ${error.message || "Ensure Cloudinary is configured."}.`, "error");
              someUploadFailed = true;
              }
          }
          setIsUploadingImages(false);
      }

      if (someUploadFailed && issueImageFiles.length > 0) {
        addToast("Some images failed to upload. The request will be submitted without them.", "error");
      }

      const requestData: Omit<RepairRequest, "id" | "status" | "submissionDate" | "lastUpdateDate"> = {
        userId: currentUserId,
        userName: formData.userName,
        tvType: formData.tvType,
        brand: formData.brand,
        model: formData.model,
        issueDescription: formData.issueDescription,
        issueImageUrls: uploadedCloudinaryUrls.length > 0 ? uploadedCloudinaryUrls : undefined,
        preferredPickupTime: new Date(formData.preferredPickupTime).toISOString(),
        pickupAddress: formData.pickupAddress,
        pickupCoordinates: formData.pickupCoordinates,
        contactNumber: formData.contactNumber,
        deliveryOption: formData.deliveryOption,
        deliveryCharge: undefined, // Let admin set this later
        isPublic: false,
        customerFeedback: "",
      };

      const result = await addRepairRequest(requestData);
      if (result) {
        setFormData(prev => ({
          ...initialFormData,
          userName: currentUser?.name || "",
          contactNumber: currentUser?.contactNumber || "",
        }));
        setIssueImageFiles([]);
        setIssueImagePreviews([]);
        if (onSuccess) onSuccess(result);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const overallIsLoading = isSubmitting || isUploadingImages || isGettingLocation;

  const fileInputStyle = "sr-only";

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 px-4 py-8 sm:py-12">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8 text-center sm:text-left">
          <div>
            <p className="text-sm uppercase tracking-widest text-indigo-500 font-semibold">Step into quick service</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mt-1">Request a TV Repair</h2>
            <p className="text-gray-600 mt-2 text-base sm:text-lg">Tell us what went wrong and attach photos just like you would on your favorite social app.</p>
          </div>
          <div className="inline-flex items-center gap-2 bg-white shadow-md rounded-full px-4 py-2 border border-indigo-50">
            <span className="h-2 w-2 rounded-full bg-green-500" aria-hidden />
            <span className="text-sm font-semibold text-gray-700">Typically responds within minutes</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 bg-white/90 backdrop-blur-lg p-6 sm:p-10 rounded-2xl shadow-2xl border border-indigo-50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="userName" className="text-sm font-semibold text-gray-700">Full Name</label>
              <input type="text" name="userName" id="userName" value={formData.userName} onChange={handleChange} required className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 text-gray-900 bg-gray-50" />
            </div>
            <div className="space-y-2">
              <label htmlFor="contactNumber" className="text-sm font-semibold text-gray-700">Contact Number</label>
              <input type="tel" name="contactNumber" id="contactNumber" value={formData.contactNumber} onChange={handleChange} required className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 text-gray-900 bg-gray-50" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="tvType" className="text-sm font-semibold text-gray-700">TV Type</label>
              <select name="tvType" id="tvType" value={formData.tvType} onChange={handleChange} className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 text-gray-900 bg-gray-50">
                {TV_TYPES_OPTIONS.map(type => <option key={type.value} value={type.value}>{type.label}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label htmlFor="brand" className="text-sm font-semibold text-gray-700">TV Brand</label>
              <input type="text" name="brand" id="brand" value={formData.brand} onChange={handleChange} required className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 text-gray-900 bg-gray-50" />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="model" className="text-sm font-semibold text-gray-700">TV Model (Optional)</label>
            <input type="text" name="model" id="model" value={formData.model} onChange={handleChange} className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 text-gray-900 bg-gray-50" />
          </div>

          <div className="space-y-2">
            <label htmlFor="issueDescription" className="text-sm font-semibold text-gray-700">Issue Description</label>
            <textarea name="issueDescription" id="issueDescription" value={formData.issueDescription} onChange={handleChange} rows={4} required className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 text-gray-900 bg-gray-50" />
          </div>

          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-gray-700">{`Upload Issue Images (Optional, max ${MAX_REPAIR_IMAGES})`}</p>
                <p className="text-xs text-gray-500">Add snaps just like posting on Facebook—drag, drop, and reorder later.</p>
              </div>
              {issueImageFiles.length >= MAX_REPAIR_IMAGES && (
                <span className="text-xs font-semibold text-red-500">{`Max ${MAX_REPAIR_IMAGES} images reached`}</span>
              )}
            </div>
            <div className="border-2 border-dashed border-indigo-200 rounded-2xl bg-indigo-50/60 p-4 sm:p-6 flex flex-col gap-4 items-center text-center">
              <input
                type="file"
                id="issueImageUpload"
                accept="image/*"
                onChange={handleFileChange}
                className={fileInputStyle}
                disabled={isUploadingImages || issueImageFiles.length >= MAX_REPAIR_IMAGES}
                aria-label={"Add an image of the issue"}
              />
              <label htmlFor="issueImageUpload" className="cursor-pointer flex flex-col items-center gap-2 text-indigo-700">
                <span className="text-3xl">📸</span>
                <div>
                  <p className="font-semibold text-base">Tap to upload or drag & drop</p>
                  <p className="text-xs text-gray-600">Up to {MAX_REPAIR_IMAGES} clear shots of the issue</p>
                </div>
              </label>
              {isUploadingImages && <p className="text-xs text-blue-500 mt-1">Uploading Images...</p>}
              {issueImagePreviews.length > 0 && (
                <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {issueImagePreviews.map((previewUrl, index) => (
                    <div key={index} className="relative group overflow-hidden rounded-xl shadow-sm bg-white">
                      <img src={previewUrl} alt={`Preview ${index + 1}`} className="h-32 w-full object-cover transition-transform duration-200 group-hover:scale-105" />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        className="absolute top-2 right-2 bg-black/60 text-white rounded-full px-2 py-1 text-xs opacity-0 group-hover:opacity-100 transition"
                        aria-label={`Remove image ${index + 1}`}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <label htmlFor="pickupAddress" className="text-sm font-semibold text-gray-700">Pickup Address</label>
              <button type="button" onClick={handleUseCurrentLocation} disabled={isGettingLocation} className="inline-flex items-center gap-2 text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 px-3 py-2 rounded-full disabled:opacity-60">
                <span className="text-base">📍</span>
                {isGettingLocation ? "Fetching..." : "Use Current Location"}
              </button>
            </div>
            <input type="text" name="pickupAddress" id="pickupAddress" value={formData.pickupAddress} onChange={handleChange} required className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 text-gray-900 bg-gray-50" />
            {formData.pickupCoordinates && ( <p className="text-xs text-gray-500"> Coordinates: Lat: {formData.pickupCoordinates.latitude.toFixed(5)}, Lon: {formData.pickupCoordinates.longitude.toFixed(5)} </p> )}
          </div>

          <div className="space-y-2">
            <label htmlFor="preferredPickupTime" className="text-sm font-semibold text-gray-700">Preferred Pickup Time</label>
            <input type="datetime-local" name="preferredPickupTime" id="preferredPickupTime" value={formData.preferredPickupTime} onChange={handleChange} required className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 text-gray-900 bg-gray-50" />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-gray-700">Service Option</label>
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 gap-3">
              <label className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 w-full sm:w-auto">
                <input type="radio" name="deliveryOption" value="pickup" checked={formData.deliveryOption === "pickup"} onChange={handleChange} className="focus:ring-indigo-400 h-4 w-4 text-indigo-600 border-gray-300"/>
                <span className="text-gray-800">Customer Drop-off/Pickup</span>
              </label>
              <label className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 w-full sm:w-auto">
                <input type="radio" name="deliveryOption" value="delivery-requested" checked={formData.deliveryOption === "delivery-requested"} onChange={handleChange} className="focus:ring-indigo-400 h-4 w-4 text-indigo-600 border-gray-300"/>
                <span className="text-gray-800">Request Pickup/Delivery</span>
              </label>
            </div>
          </div>

          {formData.deliveryOption === "delivery-requested" && (
            <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl text-sm text-indigo-900">
              A minimal delivery charge will be applied. We will contact you to confirm the final amount.
            </div>
          )}

          <button type="submit" disabled={overallIsLoading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 px-4 rounded-xl shadow-lg transition duration-200 ease-in-out disabled:opacity-60 text-base sm:text-lg">
            {overallIsLoading ? (isUploadingImages ? "Uploading Images..." : isGettingLocation ? "Fetching Location..." : "Submitting...") : "Submit Repair Request"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RepairRequestForm;
