import React, { useEffect, useState, ChangeEvent, FormEvent, useRef, useCallback } from "react";
import { RepairRequest, TVType } from "../types";
import { useData } from "@/contexts/DataContext";
import { useAuth } from "@/contexts/AuthContext";
import { TV_TYPES_OPTIONS, GUEST_USER_ID } from "../constants";
import { useToast } from "@/contexts/ToastContext";
import { uploadToCloudinary } from "../utils/cloudinaryUploader";

declare global {
  interface Window {
    L?: any;
  }
}

const DEFAULT_MAP_CENTER = {
  latitude: 27.7172,
  longitude: 85.324,
};

const loadLeaflet = (() => {
  let leafletPromise: Promise<any> | null = null;

  return async () => {
    if (typeof window === "undefined") return null;
    if (window.L) return window.L;

    if (!leafletPromise) {
      leafletPromise = new Promise((resolve, reject) => {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);

        const script = document.createElement("script");
        script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
        script.async = true;
        script.onload = () => resolve(window.L);
        script.onerror = reject;
        document.body.appendChild(script);
      });
    }

    return leafletPromise;
  };
})();

const reverseGeocode = async (latitude: number, longitude: number) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
      {
        headers: {
          "User-Agent": "tvrepairkathmandu-frontend/1.0",
          "Accept-Language": "en",
        },
      }
    );
    if (!response.ok) throw new Error("Failed to reverse geocode");
    const data = await response.json();
    return data.display_name as string;
  } catch (error) {
    console.error("Reverse geocode failed", error);
    return `Lat: ${latitude.toFixed(5)}, Lon: ${longitude.toFixed(5)} (Please add street/landmark if possible)`;
  }
};

const searchLocations = async (query: string, signal?: AbortSignal) => {
  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&addressdetails=1&limit=5`,
    {
      signal,
      headers: {
        "User-Agent": "tvrepairkathmandu-frontend/1.0",
        "Accept-Language": "en",
      },
    }
  );

  if (!response.ok) throw new Error("Search failed");
  return response.json();
};

const buildPinIcon = (L: any) =>
  new L.Icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });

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
    customerEmail: "",
    tvType: TVType.LED,
    brand: "",
    model: "",
    issueDescription: "",
    preferredPickupTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
    pickupAddress: "",
    contactNumber: "",
    notificationPreference: "email" as "email" | "whatsapp",
    notifyOnUpdates: true,
    deliveryOption: "pickup" as "pickup" | "delivery-requested",
    pickupCoordinates: undefined as { latitude: number; longitude: number; } | undefined,
  };

  const [formData, setFormData] = useState(initialFormData);
  const [issueImageFiles, setIssueImageFiles] = useState<File[]>([]);
  const [issueImagePreviews, setIssueImagePreviews] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationSearchTerm, setLocationSearchTerm] = useState("");
  const [locationSuggestions, setLocationSuggestions] = useState<any[]>([]);
  const [isSearchingLocation, setIsSearchingLocation] = useState(false);
  const [mapCenter, setMapCenter] = useState<{ latitude: number; longitude: number }>(DEFAULT_MAP_CENTER);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<any>(null);
  const leafletMarkerRef = useRef<any>(null);
  const mapReadyRef = useRef(false);
  const invalidateSizeTimeoutRef = useRef<number | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);

  useEffect(() => {
    if (currentUser?.name) {
      setFormData(prev => ({ ...prev, userName: currentUser.name || "" }));
    }
    if (currentUser?.contactNumber) {
      setFormData(prev => ({ ...prev, contactNumber: currentUser.contactNumber || ""}));
    }
    if (currentUser?.email) {
      setFormData(prev => ({ ...prev, customerEmail: currentUser.email || "" }));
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

  const validateForm = () => {
    const requiredFields: { key: keyof typeof formData; label: string }[] = [
      { key: "userName", label: "Full name" },
      { key: "contactNumber", label: "Contact number" },
      { key: "brand", label: "TV brand" },
      { key: "issueDescription", label: "Issue description" },
      { key: "pickupAddress", label: "Pickup address" },
    ];

    for (const field of requiredFields) {
      if (!formData[field.key]?.toString().trim()) {
        addToast(`${field.label} is required.`, "error");
        return false;
      }
    }

    if (
      formData.notificationPreference === "email" &&
      formData.customerEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customerEmail.trim())
    ) {
      addToast("Please enter a valid email address for updates.", "error");
      return false;
    }

    if (!formData.preferredPickupTime) {
      addToast("Please select a preferred pickup time.", "error");
      return false;
    }

    return true;
  };

  useEffect(() => {
    if (formData.pickupCoordinates) {
      setMapCenter(formData.pickupCoordinates);
    }
  }, [formData.pickupCoordinates]);

  useEffect(() => {
    if (formData.pickupAddress && !locationSearchTerm) {
      setLocationSearchTerm(formData.pickupAddress);
    }
  }, [formData.pickupAddress, locationSearchTerm]);

  const handleLocationSelection = useCallback(
    async (latitude: number, longitude: number, presetAddress?: string, toastMessage?: string) => {
      try {
        const L = await loadLeaflet();
        const readableAddress = presetAddress || (await reverseGeocode(latitude, longitude));

        setFormData(prev => ({
          ...prev,
          pickupAddress: readableAddress,
          pickupCoordinates: { latitude, longitude },
        }));
        setLocationSearchTerm(readableAddress);
        setMapCenter({ latitude, longitude });

        if (leafletMapRef.current && L) {
          leafletMapRef.current.setView([latitude, longitude], 15);
          if (leafletMarkerRef.current) {
            leafletMarkerRef.current.setLatLng([latitude, longitude]);
          } else {
            leafletMarkerRef.current = L.marker([latitude, longitude], { icon: buildPinIcon(L) }).addTo(leafletMapRef.current);
          }
        }

        if (toastMessage) addToast(toastMessage, "success");
      } catch (error) {
        console.error("Location selection failed", error);
        addToast("Could not update the map. Please check your connection and try again.", "warning");
      }
    },
    [addToast]
  );

  useEffect(() => {
    let cancelled = false;

    const initializeMap = async () => {
      try {
        const L = await loadLeaflet();
        if (!L || !mapContainerRef.current || cancelled) return;

        const map = L.map(mapContainerRef.current).setView(
          [mapCenter.latitude, mapCenter.longitude],
          13
        );

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
        }).addTo(map);

        map.on("click", (event: any) => {
          const { lat, lng } = event.latlng;
          handleLocationSelection(lat, lng, undefined, "Pinned location updated");
        });

        leafletMapRef.current = map;
        mapReadyRef.current = true;
        setIsMapReady(true);
        invalidateSizeTimeoutRef.current = window.setTimeout(() => {
          if (leafletMapRef.current && mapReadyRef.current) {
            leafletMapRef.current.invalidateSize();
          }
        }, 300);
      } catch (error) {
        console.error("Map initialization failed", error);
        addToast("Map could not load right now. Please search and enter your address.", "warning");
      }
    };

    initializeMap();

    return () => {
      cancelled = true;
      if (invalidateSizeTimeoutRef.current) {
        clearTimeout(invalidateSizeTimeoutRef.current);
        invalidateSizeTimeoutRef.current = null;
      }
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
      mapReadyRef.current = false;
      setIsMapReady(false);
    };
  }, [handleLocationSelection, addToast]);

  useEffect(() => {
    if (leafletMapRef.current && mapReadyRef.current) {
      leafletMapRef.current.setView([mapCenter.latitude, mapCenter.longitude], 14);
      if (leafletMarkerRef.current) {
        leafletMarkerRef.current.setLatLng([mapCenter.latitude, mapCenter.longitude]);
      }
    }
  }, [mapCenter]);

  useEffect(() => {
    if (!locationSearchTerm || locationSearchTerm.trim().length < 3) {
      setLocationSuggestions([]);
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(async () => {
      try {
        setIsSearchingLocation(true);
        const results = await searchLocations(locationSearchTerm.trim(), controller.signal);
        if (!controller.signal.aborted) {
          setLocationSuggestions(results);
        }
      } catch (error: any) {
        if (!controller.signal.aborted) {
          console.error("Location search error", error);
          addToast("Unable to search that location. Please try another landmark.", "warning");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearchingLocation(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [locationSearchTerm, addToast]);

  const handleSuggestionSelect = (suggestion: any) => {
    const latitude = parseFloat(suggestion.lat);
    const longitude = parseFloat(suggestion.lon);
    handleLocationSelection(latitude, longitude, suggestion.display_name, "Location set from search");
    setLocationSuggestions([]);
  };



  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      addToast("Geolocation is not supported by your browser.", "warning");
      return;
    }
    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        await handleLocationSelection(latitude, longitude, undefined, "Picked your current location");
        setIsGettingLocation(false);
      },
      (error) => {
        addToast(`Could not get location: ${error.message}`, "error");
        setIsGettingLocation(false);
      }
    );
  };

  const overallIsLoading = isSubmitting || isUploadingImages || isGettingLocation;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (overallIsLoading) return;

    if (!validateForm()) return;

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
        userName: formData.userName.trim(),
        customerEmail: formData.customerEmail.trim() || undefined,
        tvType: formData.tvType,
        brand: formData.brand.trim(),
        model: formData.model.trim() || undefined,
        issueDescription: formData.issueDescription.trim(),
        issueImageUrls: uploadedCloudinaryUrls.length > 0 ? uploadedCloudinaryUrls : undefined,
        preferredPickupTime: new Date(formData.preferredPickupTime).toISOString(),
        pickupAddress: formData.pickupAddress.trim(),
        pickupCoordinates: formData.pickupCoordinates,
        contactNumber: formData.contactNumber.trim(),
        notificationPreference: formData.notificationPreference,
        notifyOnUpdates: formData.notifyOnUpdates,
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
          customerEmail: currentUser?.email || "",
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

  const fileInputStyle = "sr-only";

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 px-4 py-6 sm:py-8 text-[clamp(0.95rem,0.35vw+0.95rem,1.05rem)]">
      <div className="max-w-6xl xl:max-w-7xl mx-auto w-full">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8 text-center sm:text-left">
          <div>
            <p className="text-sm uppercase tracking-widest text-indigo-500 font-semibold">Step into quick service</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mt-1">Request a TV Repair</h2>
            <p className="text-gray-600 mt-2 text-base sm:text-lg">Tell us what went wrong and attach photos just like you would on your favorite social app.</p>
          </div>
          <div className="inline-flex items-center gap-2 bg-white shadow-md rounded-full px-4 py-2 border border-indigo-50">
            <span className="h-2 w-2 rounded-full bg-green-500" aria-hidden />
            <span className="text-sm font-semibold text-gray-700">Typically respond within an hour</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 bg-white/90 backdrop-blur-lg p-6 sm:p-10 rounded-2xl shadow-2xl border border-indigo-50 w-full min-h-[70vh]">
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
              <label htmlFor="customerEmail" className="text-sm font-semibold text-gray-700">Email for updates (optional)</label>
              <input
                type="email"
                name="customerEmail"
                id="customerEmail"
                value={formData.customerEmail}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 text-gray-900 bg-gray-50"
              />
              <p className="text-xs text-gray-500">Used when you prefer email notifications.</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Notification preference</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className={`flex items-center gap-2 rounded-xl border p-3 cursor-pointer ${formData.notificationPreference === "email" ? "border-indigo-400 bg-indigo-50" : "border-gray-200"}`}>
                  <input
                    type="radio"
                    name="notificationPreference"
                    value="email"
                    checked={formData.notificationPreference === "email"}
                    onChange={handleChange}
                    className="text-indigo-600 focus:ring-indigo-400"
                  />
                  <span className="text-sm text-gray-800">Email</span>
                </label>
                <label className={`flex items-center gap-2 rounded-xl border p-3 cursor-pointer ${formData.notificationPreference === "whatsapp" ? "border-indigo-400 bg-indigo-50" : "border-gray-200"}`}>
                  <input
                    type="radio"
                    name="notificationPreference"
                    value="whatsapp"
                    checked={formData.notificationPreference === "whatsapp"}
                    onChange={handleChange}
                    className="text-indigo-600 focus:ring-indigo-400"
                  />
                  <span className="text-sm text-gray-800">WhatsApp</span>
                </label>
              </div>
              <label className="flex items-center gap-3 text-sm text-gray-800">
                <input
                  type="checkbox"
                  name="notifyOnUpdates"
                  checked={formData.notifyOnUpdates}
                  onChange={(e) => setFormData(prev => ({ ...prev, notifyOnUpdates: e.target.checked }))}
                  className="text-indigo-600 focus:ring-indigo-400 h-4 w-4"
                />
                <span>Send me updates as the repair progresses.</span>
              </label>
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
              <textarea
                name="issueDescription"
                id="issueDescription"
                value={formData.issueDescription}
                onChange={handleChange}
                rows={5}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 text-gray-900 bg-gray-50 min-h-[150px]"
              />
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
                <label htmlFor="pickupAddress" className="text-sm font-semibold text-gray-700">Pickup Address & Location</label>
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={isGettingLocation}
                  className="inline-flex items-center gap-2 text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 px-3 py-2 rounded-full disabled:opacity-60"
                >
                  <span className="text-base">📍</span>
                  {isGettingLocation ? "Fetching..." : "Use Current Location"}
                </button>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-[1fr_1.1fr] gap-4 sm:gap-6">
                <div className="space-y-3">
                  <div className="space-y-2">
                    <label htmlFor="locationSearch" className="text-sm font-semibold text-gray-700">Search your area or landmark</label>
                    <div className="relative">
                      <input
                        id="locationSearch"
                        type="text"
                        value={locationSearchTerm}
                        onChange={(event) => setLocationSearchTerm(event.target.value)}
                        placeholder="Type a street, chowk, or neighborhood"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 text-gray-900 bg-gray-50"
                        autoComplete="address-line1"
                      />
                      {isSearchingLocation && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-indigo-500">Searching...</span>
                      )}
                      {locationSuggestions.length > 0 && (
                        <ul className="absolute z-20 mt-2 w-full max-h-56 overflow-y-auto rounded-xl border border-indigo-100 bg-white shadow-lg">
                          {locationSuggestions.map((suggestion, index) => (
                            <li key={suggestion.place_id || index} className="border-b last:border-b-0 border-gray-100">
                              <button
                                type="button"
                                onClick={() => handleSuggestionSelect(suggestion)}
                                className="w-full text-left px-4 py-3 hover:bg-indigo-50"
                              >
                                <p className="font-semibold text-gray-800 truncate">{suggestion.display_name?.split(",")[0]}</p>
                                <p className="text-xs text-gray-600 overflow-hidden break-words leading-snug">{suggestion.display_name}</p>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="pickupAddress" className="text-sm font-semibold text-gray-700">Address details</label>
                    <textarea
                      name="pickupAddress"
                      id="pickupAddress"
                      value={formData.pickupAddress}
                      onChange={handleChange}
                      required
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 text-gray-900 bg-gray-50 min-h-[120px]"
                    />
                    {formData.pickupCoordinates && (
                      <p className="text-xs text-gray-500">
                        Coordinates: Lat: {formData.pickupCoordinates.latitude.toFixed(5)}, Lon: {formData.pickupCoordinates.longitude.toFixed(5)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-700">Pin your location</p>
                    <span className="text-xs text-gray-500">Tap the map to drop a pin</span>
                  </div>
                  <div className="rounded-xl border border-indigo-100 overflow-hidden shadow-sm bg-indigo-50/60">
                    <div ref={mapContainerRef} className="h-80 w-full" aria-label="Location selector map" />
                    {!isMapReady && (
                      <p className="p-3 text-xs text-gray-600">Loading map... please ensure you are online to fine-tune the pin.</p>
                    )}
                  </div>
                </div>
              </div>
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
