export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';
export const WS_URL = process.env.REACT_APP_WS_URL || 'http://localhost:3000';

export const PRODUCTS = [
  { id: 'turmeric', name: 'Turmeric', icon: '🟡', color: '#ffc107' },
  { id: 'cumin', name: 'Cumin', icon: '🟤', color: '#795548' },
  { id: 'coriander', name: 'Coriander', icon: '🟢', color: '#4caf50' },
  { id: 'milk', name: 'Milk', icon: '🥛', color: '#ffffff' },
  { id: 'honey', name: 'Honey', icon: '🍯', color: '#ff9800' }
];

export const QUALITY_GRADES = {
  PREMIUM: 'Premium',
  STANDARD: 'Standard',
  LOW: 'Low',
  INVALID: 'Invalid'
};

export const QUALITY_COLORS = {
  [QUALITY_GRADES.PREMIUM]: '#4caf50',
  [QUALITY_GRADES.STANDARD]: '#2196f3',
  [QUALITY_GRADES.LOW]: '#ff9800',
  [QUALITY_GRADES.INVALID]: '#f44336'
};

export const SENSOR_RANGES = {
  pH: { min: 0, max: 14, optimal: [5.5, 7.5] },
  tds: { min: 0, max: 1000, optimal: [200, 400] },
  temperature: { min: -10, max: 50, optimal: [20, 30] }
};