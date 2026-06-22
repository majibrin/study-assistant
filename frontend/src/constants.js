export const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
export const LOGO_URL = "https://res.cloudinary.com/dys8am55x/image/upload/v1768131222/logo_rk0anr.png";
export const LOADER_URL = "https://res.cloudinary.com/dys8am55x/image/upload/v1768131222/loader_riacbw.png";
export const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'dys8am55x';
export const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'ml_default';
export const CLOUDINARY_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;
