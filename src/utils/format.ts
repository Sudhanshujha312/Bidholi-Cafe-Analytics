import { API_BASE_URL } from '../config/env';

const GENERATED_MENU_IMAGES: Record<string, string> = {
  cappuccino: '/src/assets/images/menu_cappuccino_1796022638649.jpg',
  'cold coffee': '/src/assets/images/menu_cold_coffee_1796022637792.jpg',
  'masala tea': '/src/assets/images/menu_masala_tea_1796022638197.jpg',
  'veg sandwich': '/src/assets/images/menu_veg_sandwich_1796022638160.jpg',
  'french fries': '/src/assets/images/menu_french_fries_1796022639163.jpg',
  'chocolate brownie': '/src/assets/images/menu_chocolate_brownie_1796022639452.jpg',
};

export function formatINR(amount: number, decimals = 0): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function formatNumberIN(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-IN').format(safe);
}

export function formatHour(hour: number): string {
  const clamped = Math.max(0, Math.min(23, Math.floor(hour)));
  return `${String(clamped).padStart(2, '0')}:00`;
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(dateObj.getTime())) return isoDate;
  return dateObj.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  });
}

export function resolveMenuImage(name: string, apiImagePath?: string): string {
  const key = name.trim().toLowerCase();
  if (GENERATED_MENU_IMAGES[key]) {
    return GENERATED_MENU_IMAGES[key];
  }
  if (apiImagePath) {
    if (apiImagePath.startsWith('http://') || apiImagePath.startsWith('https://')) {
      return apiImagePath;
    }
    const cleanPath = apiImagePath.replace(/^\/+/, '');
    return `${API_BASE_URL}/${cleanPath}`;
  }
  return GENERATED_MENU_IMAGES.cappuccino;
}

export function resolveApiFallbackImage(apiImagePath?: string): string | null {
  if (!apiImagePath) return null;
  if (apiImagePath.startsWith('http://') || apiImagePath.startsWith('https://')) {
    return apiImagePath;
  }
  return `${API_BASE_URL}/${apiImagePath.replace(/^\/+/, '')}`;
}
