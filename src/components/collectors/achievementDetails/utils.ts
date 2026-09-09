export const formatCurrency = (
  amount: string | number | null | undefined,
): string => {
  const value = Number(amount) || 0;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

export const formatPercentage = (
  value: string | number | null | undefined,
): string => {
  const number = Number(value) || 0;
  return `${number.toFixed(2)}%`;
};