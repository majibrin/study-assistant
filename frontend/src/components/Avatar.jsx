import { useRef, useState } from 'react';
import { Camera, Loader2 } from 'lucide-react';

import { useTheme } from '../ThemeContext';
import {
  CLOUDINARY_CONFIGURED,
  CLOUDINARY_UPLOAD_URL,
  CLOUDINARY_UPLOAD_PRESET,
} from '../constants';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
];

export default function Avatar({
  avatarUrl,
  username,
  size = 80,
  editable = false,
  onUploaded,
}) {
  const { colors } = useTheme();

  const fileRef = useRef(null);
  const uploadLock = useRef(false);

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [failedUrl, setFailedUrl] = useState(null);

  const canEdit =
    editable && typeof onUploaded === 'function';

  const initial =
    username?.trim().charAt(0).toUpperCase() || '?';

  const showImage =
    avatarUrl && failedUrl !== avatarUrl;

  const wrapStyle = {
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: '50%',
    background: colors.primary,
    color: colors.primaryText,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: `${size * 0.4}px`,
    position: 'relative',
    overflow: 'hidden',
    flexShrink: 0,
    border: `2px solid ${colors.border}`,
    boxSizing: 'border-box',
  };

  const cameraBadge = {
    position: 'absolute',
    bottom: 0,
    right: 0,
    background: colors.secondary,
    color: colors.secondaryText,
    width: `${Math.max(size * 0.35, 26)}px`,
    height: `${Math.max(size * 0.35, 26)}px`,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: `2px solid ${colors.bg}`,
    cursor: uploading ? 'wait' : 'pointer',
    padding: 0,
  };

  const openPicker = () => {
    if (!canEdit || uploadLock.current) return;

    setError('');

    if (!CLOUDINARY_CONFIGURED) {
      setError(
        'Profile picture upload is currently unavailable.'
      );
      return;
    }

    fileRef.current?.click();
  };

  const handleFile = async event => {
    const file = event.target.files?.[0];

    event.target.value = '';

    if (!file || !canEdit || uploadLock.current) {
      return;
    }

    setError('');

    if (!CLOUDINARY_CONFIGURED) {
      setError(
        'Profile picture upload is currently unavailable.'
      );
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Please select a JPG, PNG or WebP image.');
      return;
    }

    if (file.size === 0) {
      setError('The selected image is empty.');
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError('Image size must not exceed 5 MB.');
      return;
    }

    uploadLock.current = true;
    setUploading(true);

    const controller = new AbortController();

    const timeout = setTimeout(
      () => controller.abort(),
      60000
    );

    let imageUploaded = false;

    try {
      const formData = new FormData();

      formData.append('file', file);
      formData.append(
        'upload_preset',
        CLOUDINARY_UPLOAD_PRESET
      );

      const response = await fetch(
        CLOUDINARY_UPLOAD_URL,
        {
          method: 'POST',
          body: formData,
          signal: controller.signal,
        }
      );

      const data = await response.json();

      clearTimeout(timeout);

      if (!response.ok) {
        if (import.meta.env.DEV) {
          console.error(
            'Cloudinary upload failed:',
            response.status,
            data?.error?.message
          );
        }

        if (response.status === 429) {
          setError(
            'Too many upload requests. Please try again later.'
          );
        } else {
          setError(
            `Upload failed (${response.status}): ${
              data?.error?.message || 'Please try again.'
            }`
          );
        }

        return;
      }

      if (
        typeof data?.secure_url !== 'string' ||
        !data.secure_url.startsWith('https://')
      ) {
        setError(
          'Unable to process the uploaded image.'
        );
        return;
      }

      imageUploaded = true;

      const saved = await onUploaded(data.secure_url);

      if (saved === false) {
        throw new Error('Profile update failed.');
      }

      setFailedUrl(null);

    } catch (err) {
      if (import.meta.env.DEV) {
        console.error('Avatar update failed:', err);
      }

      if (imageUploaded) {
        setError(
          'Image uploaded, but your profile could not be updated. Please try again.'
        );
      } else if (err.name === 'AbortError') {
        setError(
          'Upload timed out. Please try again.'
        );
      } else {
        setError(
          'Unable to upload image. Check your connection and try again.'
        );
      }

    } finally {
      clearTimeout(timeout);
      uploadLock.current = false;
      setUploading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      maxWidth: '100%',
    }}>
      <div
        style={wrapStyle}
        aria-busy={uploading}
      >
        {showImage ? (
          <img
            src={avatarUrl}
            alt={`${username || 'User'} profile picture`}
            onError={() => setFailedUrl(avatarUrl)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        ) : (
          <span>{initial}</span>
        )}

        {canEdit && (
          <button
            type="button"
            onClick={openPicker}
            disabled={uploading}
            aria-label="Change profile picture"
            style={cameraBadge}
          >
            {uploading ? (
              <Loader2
                size={Math.max(size * 0.18, 14)}
                className="avatar-spin"
              />
            ) : (
              <Camera
                size={Math.max(size * 0.18, 14)}
              />
            )}
          </button>
        )}
      </div>

      {canEdit && (
        <input
          ref={fileRef}
          type="file"
          accept={ALLOWED_TYPES.join(',')}
          onChange={handleFile}
          disabled={uploading}
          style={{ display: 'none' }}
        />
      )}

      {uploading && (
        <p
          role="status"
          style={{
            color: colors.textMuted,
            fontSize: '0.8rem',
            marginTop: '6px',
          }}
        >
          Updating profile picture...
        </p>
      )}

      {error && (
        <p
          role="alert"
          style={{
            color: colors.danger,
            fontSize: '0.8rem',
            marginTop: '6px',
            textAlign: 'center',
          }}
        >
          {error}
        </p>
      )}

      <style>{`
        .avatar-spin {
          animation: avatar-spin 1s linear infinite;
        }

        @keyframes avatar-spin {
          to { transform: rotate(360deg); }
        }

        @media (prefers-reduced-motion: reduce) {
          .avatar-spin {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
