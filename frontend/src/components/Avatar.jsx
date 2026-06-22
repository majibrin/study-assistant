import React, { useRef, useState } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import { useTheme } from '../ThemeContext';
import { CLOUDINARY_UPLOAD_URL, CLOUDINARY_UPLOAD_PRESET } from '../constants';

const Avatar = ({ avatarUrl, username, size = 80, editable = false, onUploaded }) => {
  const { colors } = useTheme();
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const wrapStyle = {
    width: `${size}px`, height: `${size}px`, borderRadius: '50%',
    background: colors.primary, color: colors.primaryText, display: 'flex',
    alignItems: 'center', justifyContent: 'center', fontWeight: 'bold',
    fontSize: `${size * 0.4}px`, position: 'relative', overflow: 'hidden',
    flexShrink: 0, border: `2px solid ${colors.border}`
  };

  const cameraBadge = {
    position: 'absolute', bottom: 0, right: 0,
    background: colors.secondary, color: colors.secondaryText,
    width: `${Math.max(size * 0.32, 22)}px`, height: `${Math.max(size * 0.32, 22)}px`,
    borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: `2px solid ${colors.bg}`, cursor: 'pointer'
  };

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError('');
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

      const res = await fetch(CLOUDINARY_UPLOAD_URL, { method: 'POST', body: formData });
      const data = await res.json();

      if (data.secure_url) {
        onUploaded(data.secure_url);
      } else {
        setError('Upload failed.');
      }
    } catch (err) {
      setError('Upload failed.');
    }
    setUploading(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={wrapStyle} onClick={() => editable && fileRef.current?.click()}>
        {avatarUrl ? (
          <img src={avatarUrl} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          username ? username.charAt(0).toUpperCase() : '?'
        )}
        {editable && (
          <div style={cameraBadge} onClick={(e) => { e.stopPropagation(); fileRef.current?.click(); }}>
            {uploading ? <Loader2 size={size * 0.18} className="spin" /> : <Camera size={size * 0.18} />}
          </div>
        )}
      </div>
      {editable && (
        <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />
      )}
      {error && <p style={{ color: colors.danger, fontSize: '0.8rem', marginTop: '6px' }}>{error}</p>}
      <style>{`.spin { animation: spin 1s linear infinite; } @keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default Avatar;
