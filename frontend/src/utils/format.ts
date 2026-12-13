export function formatRupees(amount: number) {
  const displayedAmount = amount >= 10 ? Math.floor(amount / 10) * 10 : Math.floor(amount);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(displayedAmount);
}

export function formatEventDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date(value));
}
