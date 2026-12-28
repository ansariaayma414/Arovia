export function computeAvailabilityStatus(quantity, lowThreshold = 5) {
  if (quantity <= 0) return "OUT_OF_STOCK";
  if (quantity <= lowThreshold) return "LOW_STOCK";
  return "AVAILABLE";
}
