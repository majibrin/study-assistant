import { useState, useCallback, useRef } from 'react';
import { profileAPI, getAPIError } from '../api';
import { useAuth } from '../AuthContext';

const EMPTY_PROFILE = {
  username: '',
  first_name: '',
  last_name: '',
  email: '',
  phone_number: null,
  role: 'student',
  is_staff: false,
  is_email_verified: false,
  is_phone_verified: false,
  avatar_url: '',
  university: '',
  department: '',
  city: '',
  language: 'english',
  level: '',
  study_goal: '',
  exam_focus: '',
  streak: 0,
  total_notes: 0,
  topic_stats: {},
  topic_performance: {},
  last_study_date: null,
};

const EDITABLE_FIELDS = [
  'university',
  'department',
  'city',
  'language',
  'level',
  'study_goal',
  'exam_focus',
];

export default function useProfile() {
  const { authAxios } = useAuth();

  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const savingRef = useRef(false);
  const avatarSavingRef = useRef(false);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const { data } = await profileAPI.get(authAxios);

      setProfile({ ...EMPTY_PROFILE, ...data });

      return data;
    } catch (err) {
      setError(getAPIError(err, 'Could not load profile.'));
      return null;
    } finally {
      setLoading(false);
    }
  }, [authAxios]);

  const updateField = (field, value) => {
    if (!EDITABLE_FIELDS.includes(field)) return;

    setProfile(prev => ({
      ...prev,
      [field]: value,
    }));

    setMessage('');
    setError('');
  };

  const saveProfile = async () => {
    if (savingRef.current || avatarSavingRef.current) {
      return false;
    }

    savingRef.current = true;
    setSaving(true);
    setError('');
    setMessage('');

    try {
      const payload = Object.fromEntries(
        EDITABLE_FIELDS.map(field => [
          field,
          profile[field],
        ])
      );

      const { data } = await profileAPI.update(
        authAxios,
        payload
      );

      setProfile(prev => ({ ...prev, ...data }));
      setMessage('Profile saved successfully.');

      return true;
    } catch (err) {
      setError(getAPIError(err, 'Failed to save profile.'));
      return false;
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const updateAvatar = async (url) => {
    if (savingRef.current || avatarSavingRef.current) {
      return false;
    }

    avatarSavingRef.current = true;
    setSaving(true);
    setError('');
    setMessage('');

    try {
      const { data } = await profileAPI.update(
        authAxios,
        { avatar_url: url }
      );

      setProfile(prev => ({
        ...prev,
        avatar_url: data.avatar_url,
      }));

      setMessage('Avatar updated successfully.');

      return true;
    } catch (err) {
      setError(getAPIError(err, 'Failed to update avatar.'));
      return false;
    } finally {
      avatarSavingRef.current = false;
      setSaving(false);
    }
  };

  const resetProfile = () => {
    setProfile(EMPTY_PROFILE);
    setLoading(false);
    setSaving(false);
    setError('');
    setMessage('');
  };

  return {
    profile,
    loading,
    saving,
    error,
    message,
    fetchProfile,
    updateField,
    saveProfile,
    updateAvatar,
    resetProfile,
  };
}
