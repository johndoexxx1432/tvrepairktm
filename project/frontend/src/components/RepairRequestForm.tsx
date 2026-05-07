import React, {
  useEffect,
  useState,
  ChangeEvent,
  FormEvent,
  useRef,
  useCallback,
} from "react";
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
      },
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
    },
  );

  if (!response.ok) throw new Error("Search failed");
  return response.json();
};

const buildPinIcon = (L: any) =>
  new L.Icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconRetinaUrl:
      "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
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
    preferredPickupTime: "",
    pickupAddress: "",
    contactNumber: "",
    notificationPreference: "whatsapp" as "email" | "whatsapp",
    notifyOnUpdates: true,
    deliveryOption: "pickup" as "pickup" | "delivery-requested",
    pickupCoordinates: undefined as
      | { latitude: number; longitude: number }
      | undefined,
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
  const [mapCenter, setMapCenter] = useState<{
    latitude: number;
    longitude: number;
  }>(DEFAULT_MAP_CENTER);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<any>(null);
  const leafletMarkerRef = useRef<any>(null);
  const mapReadyRef = useRef(false);
  const invalidateSizeTimeoutRef = useRef<number | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);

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

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (selectedFiles.length === 0) return;

    const remainingSlots = MAX_REPAIR_IMAGES - issueImageFiles.length;
    if (remainingSlots <= 0) {
      addToast(
        `You can upload a maximum of ${MAX_REPAIR_IMAGES} images.`,
        "warning",
      );
      event.target.value = "";
      return;
    }

    const validImages = selectedFiles
      .filter((file) => file.type.startsWith("image/"))
      .slice(0, remainingSlots);
    if (validImages.length < selectedFiles.length) {
      addToast(
        `Only images are accepted, with up to ${MAX_REPAIR_IMAGES} photos total.`,
        "warning",
      );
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
    setIssueImagePreviews((prevPreviews) => {
      const newPreviews = prevPreviews.filter(
        (_, index) => index !== indexToRemove,
      );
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
    async (
      latitude: number,
      longitude: number,
      presetAddress?: string,
      toastMessage?: string,
    ) => {
      try {
        const L = await loadLeaflet();
        const readableAddress =
          presetAddress || (await reverseGeocode(latitude, longitude));

        setFormData((prev) => ({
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
            leafletMarkerRef.current = L.marker([latitude, longitude], {
              icon: buildPinIcon(L),
            }).addTo(leafletMapRef.current);
          }
        }

        if (toastMessage) addToast(toastMessage, "success");
      } catch (error) {
        console.error("Location selection failed", error);
        addToast(
          "Could not update the map. Please check your connection and try again.",
          "warning",
        );
      }
    },
    [addToast],
  );

  useEffect(() => {
    let cancelled = false;

    const initializeMap = async () => {
      try {
        const L = await loadLeaflet();
        if (!L || !mapContainerRef.current || cancelled) return;

        const map = L.map(mapContainerRef.current).setView(
          [mapCenter.latitude, mapCenter.longitude],
          13,
        );

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
        }).addTo(map);

        const marker = L.marker([mapCenter.latitude, mapCenter.longitude], {
          icon: buildPinIcon(L),
        }).addTo(map);
        marker.bindPopup("Move this pin to your pickup location");
        leafletMarkerRef.current = marker;

        map.on("click", (event: any) => {
          const { lat, lng } = event.latlng;
          handleLocationSelection(
            lat,
            lng,
            undefined,
            "Pinned location updated",
          );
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
        addToast(
          "Map could not load right now. Please search and enter your address.",
          "warning",
        );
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
      leafletMarkerRef.current = null;
      mapReadyRef.current = false;
      setIsMapReady(false);
    };
  }, [handleLocationSelection, addToast]);

  useEffect(() => {
    if (leafletMapRef.current && mapReadyRef.current) {
      leafletMapRef.current.setView(
        [mapCenter.latitude, mapCenter.longitude],
        14,
      );
      if (leafletMarkerRef.current) {
        leafletMarkerRef.current.setLatLng([
          mapCenter.latitude,
          mapCenter.longitude,
        ]);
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
        const results = await searchLocations(
          locationSearchTerm.trim(),
          controller.signal,
        );
        if (!controller.signal.aborted) {
          setLocationSuggestions(results);
        }
      } catch (error: any) {
        if (!controller.signal.aborted) {
          console.error("Location search error", error);
          addToast(
            "Unable to search that location. Please try another landmark.",
            "warning",
          );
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
    handleLocationSelection(
      latitude,
      longitude,
      suggestion.display_name,
      "Location set from search",
    );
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
        await handleLocationSelection(
          latitude,
          longitude,
          undefined,
          "Picked your current location",
        );
        setIsGettingLocation(false);
      },
      (error) => {
        addToast(`Could not get location: ${error.message}`, "error");
        setIsGettingLocation(false);
      },
    );
  };
  const overallIsLoading =
    isSubmitting || isUploadingImages || isGettingLocation;
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (overallIsLoading) return;

    if (!validateForm()) return;
    setIsSubmitting(true);

    try {
      const currentUserId = currentUser ? currentUser.id : GUEST_USER_ID;
      if (!currentUser) {
        addToast(
          "Submitting as a guest. Please track your request using the ID you receive.",
          "info",
        );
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
            addToast(
              `Failed to upload image ${file.name}: ${error.message || "Ensure Cloudinary is configured."}.`,
              "error",
            );
            someUploadFailed = true;
          }
        }
        setIsUploadingImages(false);
      }

      if (someUploadFailed && issueImageFiles.length > 0) {
        addToast(
          "Some images failed to upload. The request will be submitted without them.",
          "error",
        );
      }

      const requestData = {
        userId: currentUserId,
        userName: formData.userName.trim(),
        customerEmail: formData.customerEmail.trim() || undefined,
        tvType: formData.tvType,
        brand: formData.brand.trim(),
        model: formData.model.trim() || undefined,
        issueDescription: formData.issueDescription.trim(),

        // ✅ Always send array
        issueImageUrls: uploadedCloudinaryUrls,

        // ✅ Safe optional preferredPickupTime
        preferredPickupTime: formData.preferredPickupTime
          ? new Date(formData.preferredPickupTime).toISOString()
          : undefined,

        pickupAddress: formData.pickupAddress.trim(),
        pickupCoordinates: formData.pickupCoordinates,
        contactNumber: formData.contactNumber.trim(),
        notificationPreference: formData.notificationPreference,
        notifyOnUpdates: formData.notifyOnUpdates,
        deliveryOption: formData.deliveryOption,
        deliveryCharge: undefined,
        isPublic: false,
        customerFeedback: "",
      };

      const result = await addRepairRequest(requestData);
      if (result) {
        setFormData((prev) => ({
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
    <div className="min-h-screen w-full bg-slate-100 text-gray-900">
      <div className="w-full px-3 py-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="mb-4 rounded-[2rem] bg-white px-5 py-5 shadow-sm sm:px-7 lg:px-8">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold text-indigo-600">
                TV Repair Kathmandu
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl lg:text-4xl">
                What happened to your TV?
              </h1>
              <p className="mt-2 max-w-3xl text-sm text-gray-600 sm:text-base">
                Post the problem, add photos if you have them, and pin where we
                should contact or pick up.
              </p>
            </div>
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-700">
              <span
                className="h-2.5 w-2.5 rounded-full bg-green-500"
                aria-hidden
              />{" "}
              Quick response on WhatsApp
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid w-full grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(360px,0.75fr)] xl:grid-cols-[minmax(0,1.35fr)_minmax(420px,0.65fr)]"
        >
          <section className="rounded-[2rem] bg-white p-4 shadow-sm sm:p-6 lg:p-8">
            <div className="mb-5 flex items-center gap-3 border-b border-gray-100 pb-4">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-2xl"
                aria-hidden
              >
                📺
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-950 sm:text-xl">
                  Create your repair post
                </h2>
                <p className="text-sm text-gray-500">
                  Keep it simple—like posting a status update.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="issueDescription" className="sr-only">
                  Problem description
                </label>
                <textarea
                  name="issueDescription"
                  id="issueDescription"
                  value={formData.issueDescription}
                  onChange={handleChange}
                  rows={8}
                  required
                  placeholder="What happened to your TV? Example: screen is black, sound works, red light blinking..."
                  className="min-h-[220px] w-full resize-y rounded-3xl border-0 bg-slate-50 px-5 py-4 text-base text-gray-900 shadow-inner outline-none ring-1 ring-slate-200 transition placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 sm:text-lg"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="brand"
                    className="text-sm font-bold text-gray-800"
                  >
                    TV brand <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="brand"
                    id="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    required
                    placeholder="Samsung, LG, Sony..."
                    className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="tvType"
                    className="text-sm font-bold text-gray-800"
                  >
                    TV type{" "}
                    <span className="font-medium text-gray-400">optional</span>
                  </label>
                  <select
                    name="tvType"
                    id="tvType"
                    value={formData.tvType}
                    onChange={handleChange}
                    className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    {TV_TYPES_OPTIONS.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="model"
                  className="text-sm font-bold text-gray-800"
                >
                  Model{" "}
                  <span className="font-medium text-gray-400">optional</span>
                </label>
                <input
                  type="text"
                  name="model"
                  id="model"
                  value={formData.model}
                  onChange={handleChange}
                  placeholder="If you know it"
                  className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="space-y-3 rounded-3xl border border-dashed border-indigo-200 bg-indigo-50/60 p-4 sm:p-5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-base font-bold text-gray-900">
                      Add photos
                    </p>
                    <p className="text-sm text-gray-600">
                      Optional, but photos help us understand the problem. Max{" "}
                      {MAX_REPAIR_IMAGES}.
                    </p>
                  </div>
                  {issueImageFiles.length >= MAX_REPAIR_IMAGES && (
                    <span className="text-xs font-bold text-red-500">
                      Max photos added
                    </span>
                  )}
                </div>
                <input
                  type="file"
                  id="issueImageUpload"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  className={fileInputStyle}
                  disabled={
                    isUploadingImages ||
                    issueImageFiles.length >= MAX_REPAIR_IMAGES
                  }
                  aria-label="Add photos of the TV issue"
                />
                <label
                  htmlFor="issueImageUpload"
                  className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-3xl bg-white px-4 py-6 text-center shadow-sm ring-1 ring-indigo-100 transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span className="text-4xl" aria-hidden>
                    📷
                  </span>
                  <span className="mt-2 text-base font-bold text-indigo-700">
                    Add photos
                  </span>
                  <span className="text-sm text-gray-500">
                    Tap to choose from your phone or computer
                  </span>
                </label>
                {issueImagePreviews.length > 0 && (
                  <div className="grid grid-cols-3 gap-3">
                    {issueImagePreviews.map((previewUrl, index) => (
                      <div
                        key={index}
                        className="group relative overflow-hidden rounded-2xl bg-white shadow-sm"
                      >
                        <img
                          src={previewUrl}
                          alt={`TV issue preview ${index + 1}`}
                          className="h-28 w-full object-cover sm:h-36"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(index)}
                          className="absolute right-2 top-2 rounded-full bg-black/65 px-2 py-1 text-xs font-bold text-white opacity-100 transition hover:bg-black sm:opacity-0 sm:group-hover:opacity-100"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start">
            <section className="rounded-[2rem] bg-white p-4 shadow-sm sm:p-6">
              <h2 className="text-lg font-bold text-gray-950">Your contact</h2>
              <p className="mb-4 text-sm text-gray-500">
                We’ll use WhatsApp by default when a phone number is provided.
              </p>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label
                    htmlFor="userName"
                    className="text-sm font-bold text-gray-800"
                  >
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="userName"
                    id="userName"
                    value={formData.userName}
                    onChange={handleChange}
                    required
                    placeholder="Your name"
                    className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="contactNumber"
                    className="text-sm font-bold text-gray-800"
                  >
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
                    className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="customerEmail"
                    className="text-sm font-bold text-gray-800"
                  >
                    Email{" "}
                    <span className="font-medium text-gray-400">optional</span>
                  </label>
                  <input
                    type="email"
                    name="customerEmail"
                    id="customerEmail"
                    value={formData.customerEmail}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>
            </section>

            <section className="rounded-[2rem] bg-white p-4 shadow-sm sm:p-6">
              <div className="mb-4">
                <h2 className="text-lg font-bold text-gray-950">
                  Pin my location
                </h2>
                <p className="text-sm text-gray-500">
                  Use your current location, search a landmark, or tap the map
                  to move the pin.
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3 ${formData.deliveryOption === "delivery-requested" ? "border-indigo-500 bg-indigo-50" : "border-gray-200 bg-white"}`}
                  >
                    <input
                      type="radio"
                      name="deliveryOption"
                      value="delivery-requested"
                      checked={formData.deliveryOption === "delivery-requested"}
                      onChange={handleChange}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="font-semibold text-gray-800">
                      I need pickup
                    </span>
                  </label>
                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3 ${formData.deliveryOption === "pickup" ? "border-indigo-500 bg-indigo-50" : "border-gray-200 bg-white"}`}
                  >
                    <input
                      type="radio"
                      name="deliveryOption"
                      value="pickup"
                      checked={formData.deliveryOption === "pickup"}
                      onChange={handleChange}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="font-semibold text-gray-800">
                      I will bring it myself
                    </span>
                  </label>
                </div>

                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={overallIsLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gray-950 px-4 py-3 font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
                >
                  <span aria-hidden>📍</span>{" "}
                  {isGettingLocation
                    ? "Finding your location..."
                    : "Use current location"}
                </button>

                <div className="relative space-y-2">
                  <label
                    htmlFor="locationSearch"
                    className="text-sm font-bold text-gray-800"
                  >
                    Search location or landmark
                  </label>
                  <input
                    type="text"
                    id="locationSearch"
                    value={locationSearchTerm}
                    onChange={(e) => setLocationSearchTerm(e.target.value)}
                    placeholder="Baneshwor, Kalanki, nearby landmark..."
                    className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    autoComplete="off"
                  />
                  {isSearchingLocation && (
                    <span className="absolute right-4 top-10 text-xs font-semibold text-indigo-500">
                      Searching...
                    </span>
                  )}
                  {locationSuggestions.length > 0 && (
                    <ul className="absolute z-20 mt-2 max-h-60 w-full overflow-y-auto rounded-2xl border border-indigo-100 bg-white shadow-xl">
                      {locationSuggestions.map((suggestion, index) => (
                        <li
                          key={suggestion.place_id || index}
                          className="border-b border-gray-100 last:border-b-0"
                        >
                          <button
                            type="button"
                            onClick={() => handleSuggestionSelect(suggestion)}
                            className="w-full px-4 py-3 text-left hover:bg-indigo-50"
                          >
                            <p className="truncate font-bold text-gray-800">
                              {suggestion.display_name?.split(",")[0]}
                            </p>
                            <p className="text-xs leading-snug text-gray-600">
                              {suggestion.display_name}
                            </p>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="pickupAddress"
                    className="text-sm font-bold text-gray-800"
                  >
                    Pickup/address location{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="pickupAddress"
                    id="pickupAddress"
                    value={formData.pickupAddress}
                    onChange={handleChange}
                    required
                    rows={3}
                    placeholder="Type your area, street, house number, or nearby landmark. You can type manually if location permission fails."
                    className="min-h-[110px] w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                  {formData.pickupCoordinates && (
                    <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-gray-500">
                      Admin/debug coordinates:{" "}
                      {formData.pickupCoordinates.latitude.toFixed(5)},{" "}
                      {formData.pickupCoordinates.longitude.toFixed(5)}
                    </p>
                  )}
                </div>

                <div className="overflow-hidden rounded-3xl border border-gray-200 bg-slate-50 shadow-inner">
                  <div
                    ref={mapContainerRef}
                    className="h-[320px] w-full sm:h-[380px] lg:h-[420px]"
                    aria-label="Location selector map with movable pin"
                  />
                  {!isMapReady && (
                    <p className="p-3 text-xs text-gray-600">
                      Loading map. If it does not load, you can still type your
                      address above.
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="preferredPickupTime"
                    className="text-sm font-bold text-gray-800"
                  >
                    Preferred pickup time{" "}
                    <span className="font-medium text-gray-400">optional</span>
                  </label>
                  <input
                    type="datetime-local"
                    name="preferredPickupTime"
                    id="preferredPickupTime"
                    value={formData.preferredPickupTime}
                    onChange={handleChange}
                    className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                  <p className="text-xs text-gray-500">
                    Leave empty and we’ll default it to tomorrow.
                  </p>
                </div>

                <p className="rounded-2xl bg-indigo-50 px-4 py-3 text-xs text-indigo-800">
                  Updates are on by default. We’ll use WhatsApp first, and email
                  only if you add one or choose it later with our team.
                </p>
                <button
                  type="submit"
                  disabled={overallIsLoading}
                  className="w-full rounded-2xl bg-indigo-600 px-5 py-4 text-base font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-indigo-700 disabled:translate-y-0 disabled:opacity-60 sm:text-lg"
                >
                  {overallIsLoading
                    ? isUploadingImages
                      ? "Uploading photos..."
                      : isGettingLocation
                        ? "Finding location..."
                        : "Posting request..."
                    : "Post repair request"}
                </button>
              </div>
            </section>
          </aside>
        </form>
      </div>
    </div>
  );
};

export default RepairRequestForm;
