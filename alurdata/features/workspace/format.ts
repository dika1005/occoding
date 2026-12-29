const countFormat = new Intl.NumberFormat("id-ID");
const decimalFormat = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 6,
});

export const formatCount = (value: number) => countFormat.format(value);
export const formatNumber = (value: number) => decimalFormat.format(value);

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return formatCount(bytes) + " B";
  if (bytes < 1024 * 1024)
    return decimalFormat.format(Math.round(bytes / 102.4) / 10) + " KiB";
  return decimalFormat.format(Math.round(bytes / (1024 * 102.4)) / 10) + " MiB";
}
