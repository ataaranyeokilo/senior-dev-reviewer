export function formatPercent(value: number): string {
  return `${value}%`;
}

export function formatSeconds(value: number): string {
  return `${value.toFixed(1)}s`;
}

export function formatUsd(value: number, digits = 4): string {
  return `$${value.toFixed(digits)}`;
}

export function formatUsdShort(value: number): string {
  if (value >= 0.1) {
    return `$${value.toFixed(4)}`;
  }
  return `$${value.toFixed(4)}`;
}
