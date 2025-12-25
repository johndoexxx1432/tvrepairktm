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

  const fileInputStyle = "w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100";

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 rounded-lg shadow-xl max-w-2xl mx-auto">
      <h2 className="text-2xl sm:text-3xl font-semibold text-gray-800 mb-6 text-center">Request a TV Repair</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="userName" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
          <input type="text" name="userName" id="userName" value={formData.userName} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-800" />
        </div>
        <div>
          <label htmlFor="contactNumber" className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
          <input type="tel" name="contactNumber" id="contactNumber" value={formData.contactNumber} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-800" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="tvType" className="block text-sm font-medium text-gray-700 mb-1">TV Type</label>
          <select name="tvType" id="tvType" value={formData.tvType} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-800">
            {TV_TYPES_OPTIONS.map(type => <option key={type.value} value={type.value}>{type.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="brand" className="block text-sm font-medium text-gray-700 mb-1">TV Brand</label>
          <input type="text" name="brand" id="brand" value={formData.brand} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-800" />
        </div>
      </div>

      <div>
        <label htmlFor="model" className="block text-sm font-medium text-gray-700 mb-1">TV Model (Optional)</label>
        <input type="text" name="model" id="model" value={formData.model} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-800" />
      </div>

      <div>
        <label htmlFor="issueDescription" className="block text-sm font-medium text-gray-700 mb-1">Issue Description</label>
        <textarea name="issueDescription" id="issueDescription" value={formData.issueDescription} onChange={handleChange} rows={4} required className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-800" />
      </div>

      <div className="space-y-4">
        <label className="block text-sm font-medium text-gray-700">{`Upload Issue Images (Optional, max ${MAX_REPAIR_IMAGES}, Unlimited Size)`}</label>
        <input
          type="file"
          id="issueImageUpload"
          accept="image/*"
          onChange={handleFileChange}
          className={fileInputStyle}
          disabled={isUploadingImages || issueImageFiles.length >= MAX_REPAIR_IMAGES}
          aria-label={"Add an image of the issue"}
        />
        {isUploadingImages && <p className="text-xs text-blue-500 mt-1">Uploading Images...</p>}
        {issueImagePreviews.length > 0 && (
          <div className="mt-2 grid grid-cols-3 gap-2">
            {issueImagePreviews.map((previewUrl, index) => (
              <div key={index} className="relative group">
                <img src={previewUrl} alt={`Preview ${index + 1}`} className="h-24 w-full object-cover rounded border border-gray-300" />
                <button 
                  type="button" 
                  onClick={() => handleRemoveImage(index)} 
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 text-xs opacity-75 group-hover:opacity-100"
                  aria-label={`Remove image ${index + 1}`}
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
        )}
        {issueImageFiles.length >= MAX_REPAIR_IMAGES && (
            <p className="text-xs text-gray-500 mt-1">{`Maximum of ${MAX_REPAIR_IMAGES} images reached.`}</p>
        )}
      </div>


      <div>
        <div className="flex justify-between items-center mb-1">
            <label htmlFor="pickupAddress" className="block text-sm font-medium text-gray-700">Pickup Address</label>
            <button type="button" onClick={handleUseCurrentLocation} disabled={isGettingLocation} className="text-xs bg-blue-100 text-blue-700 hover:bg-blue-200 px-2 py-1 rounded-md disabled:opacity-50">
                {isGettingLocation ? "Fetching..." : "Use Current Location"}
            </button>
        </div>
        <input type="text" name="pickupAddress" id="pickupAddress" value={formData.pickupAddress} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-800" />
        {formData.pickupCoordinates && ( <p className="text-xs text-gray-500 mt-1"> Coordinates: Lat: {formData.pickupCoordinates.latitude.toFixed(5)}, Lon: {formData.pickupCoordinates.longitude.toFixed(5)} </p> )}
      </div>
      
      <div>
        <label htmlFor="preferredPickupTime" className="block text-sm font-medium text-gray-700 mb-1">Preferred Pickup Time</label>
        <input type="datetime-local" name="preferredPickupTime" id="preferredPickupTime" value={formData.preferredPickupTime} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-800" />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Service Option</label>
        <div className="flex items-center space-x-4">
            <label className="flex items-center"> <input type="radio" name="deliveryOption" value="pickup" checked={formData.deliveryOption === "pickup"} onChange={handleChange} className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300"/> <span className="ml-2 text-gray-700">Customer Drop-off/Pickup</span> </label>
            <label className="flex items-center"> <input type="radio" name="deliveryOption" value="delivery-requested" checked={formData.deliveryOption === "delivery-requested"} onChange={handleChange} className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300"/> <span className="ml-2 text-gray-700">Request Pickup/Delivery</span> </label>
        </div>
      </div>

      {formData.deliveryOption === "delivery-requested" && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
            <p className="text-sm text-blue-800">
            A minimal delivery charge will be applied. We will contact you to confirm the final amount.
            </p>
        </div>
      )}

      <button type="submit" disabled={overallIsLoading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-md shadow-sm transition duration-150 ease-in-out disabled:opacity-50 text-base sm:text-lg">
        {overallIsLoading ? (isUploadingImages ? "Uploading Images..." : isGettingLocation ? "Fetching Location..." : "Submitting...") : "Submit Repair Request"}
      </button>
    </form>
  );
};

export default RepairRequestForm;
