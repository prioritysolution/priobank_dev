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

/** Self / Team business amounts from agent row (API field fallbacks). */
export const getSelfBusinessAmount = (row: any) =>
  row?.Self_Business_Amount ??
  row?.Self_Business ??
  row?.Self_Amount ??
  row?.Business_Self ??
  0;

export const getTeamBusinessAmount = (row: any) =>
  row?.Team_Business_Amount ??
  row?.Team_Business ??
  row?.Team_Amount ??
  row?.Business_Team ??
  0;

export const getTotalBusinessAmount = (row: any) => {
  const total = Number(row?.Business_Amount);
  if (!Number.isNaN(total) && row?.Business_Amount !== null && row?.Business_Amount !== undefined) {
    return total;
  }
  return Number(getSelfBusinessAmount(row) || 0) + Number(getTeamBusinessAmount(row) || 0);
};
