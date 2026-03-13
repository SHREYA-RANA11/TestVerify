import React from 'react';
import { toast } from 'react-hot-toast';

// This is a utility component, not a visual component
// Toasts are handled by react-hot-toast directly in App.jsx

const ToastNotification = () => {
  return null;
};

export const showSuccess = (message) => {
  toast.success(message);
};

export const showError = (message) => {
  toast.error(message);
};

export const showInfo = (message) => {
  toast(message);
};

export default ToastNotification;