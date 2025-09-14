/**
 * Format a number as currency
 * @param {number} amount - The amount to format
 * @param {string} currency - Currency code (default: 'USD')
 * @returns {string} Formatted currency string
 */
const formatCurrency = (amount, currency = 'USD') => {
  // Handle null, undefined, or non-numeric values
  if (amount === null || amount === undefined || isNaN(Number(amount))) {
    return '$0.00';
  }
  
  // Convert to number in case it's a string
  const numAmount = Number(amount);
  
  // Format as currency
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(numAmount);
};

export default formatCurrency;
