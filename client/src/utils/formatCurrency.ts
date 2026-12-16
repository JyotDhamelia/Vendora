const formatCurrency = (amount: number | string | null | undefined, currency = 'INR'): string => {
  if (amount === null || amount === undefined || isNaN(Number(amount))) {
    return currency === 'INR' ? '₹0.00' : '$0.00';
  }

  const numAmount = Number(amount);
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(numAmount);
};

export default formatCurrency;
