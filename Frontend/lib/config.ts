export const getApiUrl = (): string => {
  // If explicitly configured to a non-localhost URL, use it
  if (process.env.NEXT_PUBLIC_API_URL && !process.env.NEXT_PUBLIC_API_URL.includes('localhost')) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/, '');
  }

  // In the browser, use same-origin relative /api/* routed by the unified server
  if (typeof window !== 'undefined') {
    if (window.location.hostname.includes('onrender.com')) {
      return 'https://fitquest-backend-zwvc.onrender.com';
    }
    return '';
  }

  // Server-side default
  return process.env.NEXT_PUBLIC_API_URL || '';
};
