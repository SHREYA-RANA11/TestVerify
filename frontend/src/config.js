export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';
export const WS_URL = process.env.REACT_APP_WS_URL || 'http://localhost:3000';

export const PRODUCTS = [
  { id: 'turmeric', name: 'Turmeric', icon: '🟡', phRange: [5.5, 7.5], tdsRange: [200, 350] },
  { id: 'cumin', name: 'Cumin', icon: '🟤', phRange: [5.0, 7.0], tdsRange: [250, 400] },
  { id: 'coriander', name: 'Coriander', icon: '🟢', phRange: [6.0, 8.0], tdsRange: [150, 300] },
  { id: 'milk', name: 'Milk', icon: '🥛', phRange: [6.4, 7.0], tdsRange: [300, 450] },
  { id: 'honey', name: 'Honey', icon: '🍯', phRange: [3.5, 5.0], tdsRange: [450, 600] }
];

export const QUALITY_COLORS = {
  Premium: '#4caf50',
  Standard: '#2196f3',
  Low: '#ff9800',
  Invalid: '#f44336'
};