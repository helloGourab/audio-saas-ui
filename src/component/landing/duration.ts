export function formatDuration(value: number) {
  const seconds = Math.floor(value || 0);
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}
