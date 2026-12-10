import { useState, useRef } from 'react';
import { studyAPI, getAPIError } from '../api';
import { useAuth } from '../AuthContext';

export default function useStudy() {
  const { authAxios } = useAuth();

  const [note, setNote] = useState('');
  const [result, setResult] = useState(null);
  const [selected, setSelected] = useState({});
  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const generatingRef = useRef(false);
  const submittingRef = useRef(false);

  const submitted = result?.is_quiz_completed === true;
  const score = result?.score ?? null;

  const explain = async () => {
    if (generatingRef.current) return false;

    const content = note.trim();

    if (!content) {
      setError('Please enter your study notes.');
      return false;
    }

    if (content.length > 10000) {
      setError('Notes cannot exceed 10,000 characters.');
      return false;
    }

    generatingRef.current = true;
    setGenerating(true);
    setError('');

    try {
      const { data } = await studyAPI.explain(
        authAxios,
        content
      );

      setResult(data);
      setSelected({});
      setNote('');

      return true;
    } catch (err) {
      setError(getAPIError(err, 'Failed to generate explanation.'));
      return false;
    } finally {
      generatingRef.current = false;
      setGenerating(false);
    }
  };

  const selectAnswer = (questionIndex, optionIndex) => {
    if (submitted || submittingRef.current) return;

    setSelected(prev => ({
      ...prev,
      [questionIndex]: optionIndex,
    }));

    setError('');
  };

  const submitQuiz = async () => {
    if (!result || submitted || submittingRef.current) {
      return false;
    }

    const questions = result.questions || [];

    const allAnswered = questions.length > 0 &&
      questions.every((question, index) =>
        Number.isInteger(selected[index]) &&
        selected[index] >= 0 &&
        selected[index] < question.options.length
      );

    if (!allAnswered) {
      setError('Please answer all questions.');
      return false;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setError('');

    try {
      const { data } = await studyAPI.submitQuiz(
        authAxios,
        result.id,
        selected
      );

      setResult(prev => ({
        ...prev,
        ...data,
        is_quiz_completed: true,
      }));

      return true;
    } catch (err) {
      setError(getAPIError(err, 'Failed to submit quiz.'));
      return false;
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const restoreStudy = (study) => {
    setResult(study);
    setSelected({});
    setError('');
  };

  const resetStudy = () => {
    setNote('');
    setResult(null);
    setSelected({});
    setError('');
  };

  return {
    note,
    setNote,
    result,
    selected,
    submitted,
    score,
    generating,
    submitting,
    error,
    explain,
    selectAnswer,
    submitQuiz,
    restoreStudy,
    resetStudy,
  };
}
