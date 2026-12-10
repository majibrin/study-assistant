import { useState } from 'react';
import { adminAPI, getAPIError } from '../api';
import { useAuth } from '../AuthContext';

export default function useAdmin() {
  const { authAxios } = useAuth();

  const [adminData, setAdminData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchAnalytics = async () => {
    setLoading(true);
    setError('');

    try {
      const { data } = await adminAPI.getAnalytics(
        authAxios
      );

      setAdminData(data);

      return data;
    } catch (err) {
      setAdminData(null);
      setError(
        getAPIError(err, 'Could not load admin analytics.')
      );

      return null;
    } finally {
      setLoading(false);
    }
  };

  const resetAdmin = () => {
    setAdminData(null);
    setLoading(false);
    setError('');
  };

  return {
    adminData,
    loading,
    error,
    fetchAnalytics,
    resetAdmin,
  };
}
