import React, { useCallback, useEffect, useRef, useState } from "react";
import L, { LeafletMouseEvent } from "leaflet";
import "leaflet/dist/leaflet.css";
import { useToast } from "@/contexts/ToastContext";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

export interface Coordinates {
  latitude: number;
  longitude: number;
}

interface LocationPickerProps {
  pickupAddress: string;
  pickupCoordinates?: Coordinates;
  onAddressChange: (address: string) => void;
  onCoordinatesChange: (coordinates: Coordinates | undefined) => void;
  onLoadingChange?: (isLoading: boolean) => void;
  disabled?: boolean;
}

interface NominatimSearchResult {
  place_id?: number;
  lat: string;
  lon: string;
  display_name: string;
}

interface NominatimReverseResult {
  display_name?: string;
}

const DEFAULT_MAP_CENTER: Coordinates = {
  latitude: 27.7172,
  longitude: 85.324,
};

const fallbackAddress = (latitude: number, longitude: number) =>
  `Lat: ${latitude.toFixed(5)}, Lon: ${longitude.toFixed(5)} (Please add street/landmark if possible)`;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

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
    const data = (await response.json()) as NominatimReverseResult;
    return data.display_name || fallbackAddress(latitude, longitude);
  } catch (error) {
    console.error("Reverse geocode failed", error);
    return fallbackAddress(latitude, longitude);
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
  return (await response.json()) as NominatimSearchResult[];
};

const LocationPicker: React.FC<LocationPickerProps> = ({
  pickupAddress,
  pickupCoordinates,
  onAddressChange,
  onCoordinatesChange,
  onLoadingChange,
  disabled = false,
}) => {
  const { addToast } = useToast();
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationSearchTerm, setLocationSearchTerm] = useState("");
  const [locationSuggestions, setLocationSuggestions] = useState<
    NominatimSearchResult[]
  >([]);
  const [isSearchingLocation, setIsSearchingLocation] = useState(false);
  const [mapCenter, setMapCenter] = useState<Coordinates>(
    pickupCoordinates || DEFAULT_MAP_CENTER,
  );
  const [isMapReady, setIsMapReady] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const leafletMarkerRef = useRef<L.Marker | null>(null);
  const invalidateSizeTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (pickupCoordinates) {
      setMapCenter(pickupCoordinates);
    }
  }, [pickupCoordinates]);

  useEffect(() => {
    onLoadingChange?.(isGettingLocation);
  }, [isGettingLocation, onLoadingChange]);

  useEffect(() => {
    if (pickupAddress && !locationSearchTerm) {
      setLocationSearchTerm(pickupAddress);
    }
  }, [pickupAddress, locationSearchTerm]);

  const moveMarker = useCallback((coordinates: Coordinates, zoom = 15) => {
    const map = leafletMapRef.current;
    if (!map) return;

    const latLng: L.LatLngExpression = [
      coordinates.latitude,
      coordinates.longitude,
    ];
    map.setView(latLng, zoom);

    if (leafletMarkerRef.current) {
      leafletMarkerRef.current.setLatLng(latLng);
    } else {
      leafletMarkerRef.current = L.marker(latLng).addTo(map);
      leafletMarkerRef.current.bindPopup("Move this pin to your pickup location");
    }
  }, []);

  const handleLocationSelection = useCallback(
    async (
      latitude: number,
      longitude: number,
      presetAddress?: string,
      toastMessage?: string,
    ) => {
      try {
        const readableAddress =
          presetAddress || (await reverseGeocode(latitude, longitude));
        const coordinates = { latitude, longitude };

        onAddressChange(readableAddress);
        onCoordinatesChange(coordinates);
        setLocationSearchTerm(readableAddress);
        setMapCenter(coordinates);
        moveMarker(coordinates);

        if (toastMessage) addToast(toastMessage, "success");
      } catch (error) {
        console.error("Location selection failed", error);
        addToast(
          "Could not update the map. Please check your connection and try again.",
          "warning",
        );
      }
    },
    [addToast, moveMarker, onAddressChange, onCoordinatesChange],
  );

  useEffect(() => {
    if (!mapContainerRef.current || leafletMapRef.current) return;

    try {
      const latLng: L.LatLngExpression = [
        mapCenter.latitude,
        mapCenter.longitude,
      ];
      const map = L.map(mapContainerRef.current).setView(latLng, 13);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);

      const marker = L.marker(latLng).addTo(map);
      marker.bindPopup("Move this pin to your pickup location");

      map.on("click", (event: LeafletMouseEvent) => {
        const { lat, lng } = event.latlng;
        handleLocationSelection(lat, lng, undefined, "Pinned location updated");
      });

      leafletMapRef.current = map;
      leafletMarkerRef.current = marker;
      setIsMapReady(true);
      invalidateSizeTimeoutRef.current = window.setTimeout(() => {
        leafletMapRef.current?.invalidateSize();
      }, 300);
    } catch (error) {
      console.error("Map initialization failed", error);
      addToast(
        "Map could not load right now. Please search and enter your address.",
        "warning",
      );
    }

    return () => {
      if (invalidateSizeTimeoutRef.current) {
        clearTimeout(invalidateSizeTimeoutRef.current);
        invalidateSizeTimeoutRef.current = null;
      }

      leafletMapRef.current?.remove();
      leafletMapRef.current = null;
      leafletMarkerRef.current = null;
      setIsMapReady(false);
    };
  }, [addToast, handleLocationSelection]);

  useEffect(() => {
    if (leafletMapRef.current) {
      moveMarker(mapCenter, 14);
    }
  }, [mapCenter, moveMarker]);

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
      } catch (error) {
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

  const handleSuggestionSelect = (suggestion: NominatimSearchResult) => {
    const latitude = Number.parseFloat(suggestion.lat);
    const longitude = Number.parseFloat(suggestion.lon);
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

  const isLocationDisabled = disabled || isGettingLocation;

  return (
    <>
      <button
        type="button"
        onClick={handleUseCurrentLocation}
        disabled={isLocationDisabled}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gray-950 px-4 py-3 font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
      >
        <span aria-hidden>📍</span>{" "}
        {isGettingLocation ? "Finding your location..." : "Use current location"}
      </button>

      <div className="relative space-y-2">
        <label htmlFor="locationSearch" className="text-sm font-bold text-gray-800">
          Search location or landmark
        </label>
        <input
          type="text"
          id="locationSearch"
          value={locationSearchTerm}
          onChange={(event) => setLocationSearchTerm(event.target.value)}
          placeholder="Baneshwor, Kalanki, nearby landmark..."
          className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          autoComplete="off"
          disabled={disabled}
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
                key={suggestion.place_id || `${suggestion.lat}-${suggestion.lon}-${index}`}
                className="border-b border-gray-100 last:border-b-0"
              >
                <button
                  type="button"
                  onClick={() => handleSuggestionSelect(suggestion)}
                  className="w-full px-4 py-3 text-left hover:bg-indigo-50"
                  disabled={disabled}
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
        <label htmlFor="pickupAddress" className="text-sm font-bold text-gray-800">
          Pickup/address location <span className="text-red-500">*</span>
        </label>
        <textarea
          name="pickupAddress"
          id="pickupAddress"
          value={pickupAddress}
          onChange={(event) => onAddressChange(event.target.value)}
          required
          rows={3}
          placeholder="Type your area, street, house number, or nearby landmark. You can type manually if location permission fails."
          className="min-h-[110px] w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          disabled={disabled}
        />
        {pickupCoordinates && (
          <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-gray-500">
            Admin/debug coordinates: {pickupCoordinates.latitude.toFixed(5)}, {" "}
            {pickupCoordinates.longitude.toFixed(5)}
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
            Loading map. If it does not load, you can still type your address above.
          </p>
        )}
      </div>
    </>
  );
};

export default LocationPicker;
