export const inr = (
  value: number,
  opts: { compact?: boolean; decimals?: number } = {},
) => {
  const { compact = false, decimals = 0 } = opts;
  if (compact) {
    if (Math.abs(value) >= 1e7) return `₹${(value / 1e7).toFixed(2)} Cr`;
    if (Math.abs(value) >= 1e5) return `₹${(value / 1e5).toFixed(2)} L`;
    if (Math.abs(value) >= 1e3) return `₹${(value / 1e3).toFixed(1)}K`;
  }
  return `₹${value.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
};

export const pct = (value: number) =>
  `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;

export const spark = (values: number[]) =>
  values.map((value, index) => ({ x: index, y: value }));
