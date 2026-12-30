/** Short vibration, on the telephones that have it. */
export function haptic(ms = 35) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(ms);
}
