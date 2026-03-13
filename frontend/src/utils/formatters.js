export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatPH = (value) => {
  return value?.toFixed(2) || '0.00';
};

export const formatTDS = (value) => {
  return value?.toFixed(0) || '0';
};

export const formatTemperature = (value) => {
  return value?.toFixed(1) || '0.0';
};

export const formatConfidence = (value) => {
  return value?.toFixed(1) || '0.0';
};

export const formatNumber = (num, decimals = 0) => {
  if (num === undefined || num === null) return '0';
  return num.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
};