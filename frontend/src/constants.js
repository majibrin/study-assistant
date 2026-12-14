import packageInfo from '../package.json';

// Application metadata
export const APP_VERSION = packageInfo.version;


// Backend API configuration
export const API = (
  import.meta.env.VITE_API_URL ||
  'http://127.0.0.1:8000/api'
).trim().replace(/\/+$/, '');


// Application assets

export const LOGO_URL =
  'https://res.cloudinary.com/dys8am55x/image/upload/v1768131222/logo_rk0anr.png';

export const LOADER_URL =
  'https://res.cloudinary.com/dys8am55x/image/upload/v1768131222/loader_riacbw.png';


// Cloudinary configuration

export const CLOUDINARY_CLOUD_NAME = (
  import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || ''
).trim();

export const CLOUDINARY_UPLOAD_PRESET = (
  import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || ''
).trim();

export const CLOUDINARY_CONFIGURED = Boolean(
  CLOUDINARY_CLOUD_NAME &&
  CLOUDINARY_UPLOAD_PRESET
);

export const CLOUDINARY_UPLOAD_URL =
  CLOUDINARY_CONFIGURED
    ? `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`
    : '';
