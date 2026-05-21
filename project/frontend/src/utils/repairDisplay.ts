import type { RepairRequest } from "../types";

export const formatPreferredPickupTime = (value?: string | null): string => {
  if (!value) return "Not Specified";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not Specified";

  return date.toLocaleString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export const getPickupNavigationUrl = (
  request: Pick<RepairRequest, "pickupAddress" | "pickupCoordinates" | "deliveryOption">,
): string | null => {
  if (request.deliveryOption !== "delivery-requested") return null;
  const latitude = request.pickupCoordinates?.latitude;
  const longitude = request.pickupCoordinates?.longitude;

  if (typeof latitude === "number" && typeof longitude === "number") {
    return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
  }

  const address = request.pickupAddress?.trim();
  if (!address) return null;

  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
};
