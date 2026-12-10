import { useState } from 'react';
import { studyAPI, getAPIError } from '../api';
import { useAuth } from '../AuthContext';

export default function useHistory() {
  const { authAxios } = useAuth();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const fetchHistory = async () => {
    setLoading(true);
    setError('');

    try {
      const { data } = await studyAPI.getHistory(authAxios);

      const studies = Array.isArray(data)
        ? data
        : data.results || [];

      setHistory(studies);

      return studies;
    } catch (err) {
      setError(getAPIError(err, 'Could not load study history.'));
      return null;
    } finally {
      setLoading(false);
    }
  };

  const openStudy = async (id) => {
    setLoading(true);
    setError('');

    try {
      const { data } = await studyAPI.getDetail(
        authAxios,
        id
      );

      return data;
    } catch (err) {
      setError(getAPIError(err, 'Could not open study.'));
      return null;
    } finally {
      setLoading(false);
    }
  };

  const deleteStudy = async (id) => {
    if (deleting) return false;

    setDeleting(true);
    setError('');

    try {
      await studyAPI.deleteStudy(authAxios, id);

      setHistory(prev =>
        prev.filter(study => study.id !== id)
      );

      return true;
    } catch (err) {
      setError(getAPIError(err, 'Could not delete study.'));
      return false;
    } finally {
      setDeleting(false);
    }
  };

  const clearHistory = async () => {
    if (deleting) return false;

    setDeleting(true);
    setError('');

    try {
      await studyAPI.clearHistory(authAxios);

      setHistory([]);

      return true;
    } catch (err) {
      setError(getAPIError(err, 'Could not clear history.'));
      return false;
    } finally {
      setDeleting(false);
    }
  };

  const resetHistory = () => {
    setHistory([]);
    setError('');
    setLoading(false);
    setDeleting(false);
  };

  return {
    history,
    loading,
    deleting,
    error,
    fetchHistory,
    openStudy,
    deleteStudy,
    clearHistory,
    resetHistory,
  };
}
