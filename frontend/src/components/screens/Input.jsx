import { useEffect, useRef, useState } from 'react';

import { useTheme } from '../../ThemeContext';
import { makeAuthAxios, studyAPI, getAPIError } from '../../api';


const MAX_NOTE_LENGTH = 10000;
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const SUPPORTED_EXTENSIONS = [
  'pdf',
  'docx',
  'doc',
  'txt',
  'jpg',
  'jpeg',
  'png',
  'webp',
];

const ACCEPTED_FILES = SUPPORTED_EXTENSIONS
  .map(extension => `.${extension}`)
  .join(',');


export default function Input({
  note,
  onChange,
  onSubmit,
  onBack,
  loading = false,
}) {
  const { colors } = useTheme();

  const [extracting, setExtracting] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadMessage, setUploadMessage] = useState('');
  const [selectedFile, setSelectedFile] = useState('');
  const [pendingExtraction, setPendingExtraction] = useState(null);

  const fileInputRef = useRef(null);
  const controllerRef = useRef(null);

  const busy = loading || extracting;

  const characterCount = note.length;

  const canSubmit =
    !busy &&
    !pendingExtraction &&
    note.trim().length > 0 &&
    characterCount <= MAX_NOTE_LENGTH;


  // Cancel an active request when leaving this screen.

  useEffect(() => {
    return () => {
      const controller = controllerRef.current;

      controllerRef.current = null;

      controller?.abort();
    };
  }, []);


  // File validation

  const validateFile = file => {
    const extension = file.name
      .split('.')
      .pop()
      .toLowerCase();

    if (
      !file.name.includes('.') ||
      !SUPPORTED_EXTENSIONS.includes(extension)
    ) {
      return 'This file type is not supported.';
    }

    if (file.size === 0) {
      return 'The selected file is empty.';
    }

    if (file.size > MAX_FILE_SIZE) {
      return 'The file must not exceed 10 MB.';
    }

    return '';
  };


  // Apply extracted text to the study note.

  const applyExtraction = result => {
    onChange(result.text.slice(0, MAX_NOTE_LENGTH));

    setPendingExtraction(null);
    setUploadError('');

    const wasTruncated =
      result.truncated ||
      result.text.length > MAX_NOTE_LENGTH;

    if (wasTruncated) {
      setUploadMessage(
        `The extracted material contains ${
          result.original_length.toLocaleString()
        } characters. Only the first ${
          MAX_NOTE_LENGTH.toLocaleString()
        } characters can be used. Review the text before continuing.`
      );

      return;
    }

    setUploadMessage(
      result.ocr_used
        ? 'Text extracted using OCR. Review it for recognition errors before continuing.'
        : 'Text extracted successfully. Review or edit it before continuing.'
    );
  };


  // Upload and extract study material.

  const handleFileChange = async event => {
    const file = event.target.files?.[0];

    // Allow the same file to be selected again.
    event.target.value = '';

    if (
      !file ||
      busy ||
      controllerRef.current ||
      pendingExtraction
    ) {
      return;
    }

    setUploadError('');
    setUploadMessage('');
    setSelectedFile('');

    const validationError = validateFile(file);

    if (validationError) {
      setUploadError(validationError);
      return;
    }

    const controller = new AbortController();

    controllerRef.current = controller;

    setSelectedFile(file.name);
    setExtracting(true);

    try {
      const { data } = await studyAPI.extractFile(
        makeAuthAxios(),
        file,
        controller.signal
      );

      if (
        controller.signal.aborted ||
        controllerRef.current !== controller
      ) {
        return;
      }

      if (
        typeof data?.text !== 'string' ||
        !data.text.trim() ||
        !Number.isInteger(data.original_length) ||
        data.original_length < 1
      ) {
        setUploadError(
          'No valid extracted text was returned.'
        );

        return;
      }

      // Ask before replacing existing study material.

      if (note.trim()) {
        setPendingExtraction(data);
      } else {
        applyExtraction(data);
      }

    } catch (error) {
      if (
        controller.signal.aborted ||
        controllerRef.current !== controller
      ) {
        return;
      }

      setUploadError(
        getAPIError(
          error,
          'Unable to extract text from this file.'
        )
      );

    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
        setExtracting(false);
      }
    }
  };


  // Cancel the current upload or extraction request.

  const cancelExtraction = () => {
    const controller = controllerRef.current;

    controllerRef.current = null;

    controller?.abort();

    setExtracting(false);
    setSelectedFile('');
    setUploadError('');
    setUploadMessage('File extraction cancelled.');
  };


  // Keep the existing note instead of replacing it.

  const discardExtraction = () => {
    setPendingExtraction(null);
    setSelectedFile('');
    setUploadMessage(
      'Your existing study material has been preserved.'
    );
  };


  // Styles

  const textareaStyle = {
    width: '100%',
    minHeight: '250px',
    padding: '15px',
    borderRadius: '8px',
    border: `1px solid ${colors.border}`,
    fontSize: '1rem',
    lineHeight: '1.6',
    boxSizing: 'border-box',
    background: colors.inputBg,
    color: colors.text,
    resize: 'vertical',
    fontFamily: 'inherit',
  };

  const uploadBoxStyle = {
    padding: '16px',
    marginBottom: '20px',
    border: `1px dashed ${colors.border}`,
    borderRadius: '10px',
    background: colors.surfaceAlt,
    textAlign: 'center',
  };

  const uploadButtonStyle = {
    width: '100%',
    padding: '12px',
    borderRadius: '8px',
    border: `1px solid ${colors.border}`,
    background: colors.inputBg,
    color: colors.text,
    fontSize: '0.9rem',
    fontWeight: '600',
    cursor: busy || pendingExtraction
      ? 'not-allowed'
      : 'pointer',
    opacity: busy || pendingExtraction ? 0.6 : 1,
  };

  const actionButtonStyle = {
    padding: '10px 14px',
    borderRadius: '8px',
    border: `1px solid ${colors.border}`,
    background: colors.inputBg,
    color: colors.text,
    fontSize: '0.85rem',
    cursor: 'pointer',
  };

  const btnStyle = {
    width: '100%',
    padding: '16px',
    border: 'none',
    borderRadius: '8px',
    cursor: canSubmit ? 'pointer' : 'not-allowed',
    fontWeight: 'bold',
    fontSize: '1rem',
    background: canSubmit
      ? colors.primary
      : colors.surfaceAlt,
    color: canSubmit
      ? colors.primaryText
      : colors.textMuted,
  };

  const linkBtn = {
    background: 'none',
    border: 'none',
    color: colors.secondary,
    cursor: busy ? 'not-allowed' : 'pointer',
    marginTop: '12px',
    width: '100%',
    textAlign: 'center',
    fontSize: '0.95rem',
    opacity: busy ? 0.6 : 1,
  };


  // Study submission

  const handleSubmit = async event => {
    event.preventDefault();

    if (!canSubmit || controllerRef.current) {
      return;
    }

    await onSubmit();
  };


  return (
    <form
      onSubmit={handleSubmit}
      style={{ width: '100%' }}
      aria-busy={busy}
    >
      <h3 style={{
        marginBottom: '8px',
        color: colors.text,
        textAlign: 'center',
      }}>
        Start Studying
      </h3>

      <p style={{
        color: colors.textMuted,
        fontSize: '0.9rem',
        textAlign: 'center',
        marginBottom: '20px',
      }}>
        Enter a topic, paste your notes or upload
        study material. Thinkora will explain it
        and generate practice questions.
      </p>

      {/* Study material upload */}

      <section
        style={uploadBoxStyle}
        aria-label="Upload study material"
      >
        <h4 style={{
          color: colors.text,
          marginTop: 0,
          marginBottom: '8px',
          fontSize: '1rem',
        }}>
          Upload Study Material
        </h4>

        <p style={{
          color: colors.textMuted,
          fontSize: '0.8rem',
          lineHeight: '1.5',
          marginBottom: '14px',
        }}>
          PDF, DOC, DOCX, TXT or images.
          <br />
          Maximum file size: 10 MB.
          <br />
          PDFs: 20 pages, including up to 5 OCR pages.
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_FILES}
          onChange={handleFileChange}
          disabled={busy || Boolean(pendingExtraction)}
          style={{ display: 'none' }}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={busy || Boolean(pendingExtraction)}
          style={uploadButtonStyle}
        >
          {extracting
            ? 'Extracting Text...'
            : 'Choose File'}
        </button>

        {selectedFile && (
          <p style={{
            color: colors.textMuted,
            fontSize: '0.8rem',
            marginTop: '10px',
            overflowWrap: 'anywhere',
          }}>
            {selectedFile}
          </p>
        )}

        {extracting && (
          <div role="status" style={{
            marginTop: '12px',
          }}>
            <p style={{
              color: colors.textMuted,
              fontSize: '0.85rem',
              lineHeight: '1.5',
            }}>
              Reading your study material.
              Scanned documents and images
              may take longer to process.
            </p>

            <button
              type="button"
              onClick={cancelExtraction}
              style={actionButtonStyle}
            >
              Cancel
            </button>
          </div>
        )}

        {uploadError && (
          <p
            role="alert"
            style={{
              color: colors.danger,
              fontSize: '0.85rem',
              lineHeight: '1.5',
              marginTop: '12px',
            }}
          >
            {uploadError}
          </p>
        )}

        {uploadMessage && (
          <p
            role="status"
            style={{
              color: colors.text,
              fontSize: '0.85rem',
              lineHeight: '1.5',
              marginTop: '12px',
            }}
          >
            {uploadMessage}
          </p>
        )}

        {pendingExtraction && (
          <div style={{
            marginTop: '16px',
            padding: '12px',
            border: `1px solid ${colors.border}`,
            borderRadius: '8px',
            background: colors.inputBg,
            textAlign: 'left',
          }}>
            <strong style={{
              color: colors.text,
              fontSize: '0.9rem',
            }}>
              Replace your existing note?
            </strong>

            <p style={{
              color: colors.textMuted,
              fontSize: '0.85rem',
              lineHeight: '1.5',
            }}>
              You already have study material.
              Replacing it will remove the current
              text from the editor.
            </p>

            <div style={{
              maxHeight: '150px',
              overflowY: 'auto',
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
              padding: '10px',
              borderRadius: '6px',
              background: colors.surfaceAlt,
              color: colors.text,
              fontSize: '0.8rem',
              lineHeight: '1.5',
              marginBottom: '12px',
            }}>
              {pendingExtraction.text.slice(0, 500)}
              {pendingExtraction.text.length > 500
                ? '...'
                : ''}
            </div>

            {(
              pendingExtraction.truncated ||
              pendingExtraction.text.length > MAX_NOTE_LENGTH
            ) && (
              <p style={{
                color: colors.danger,
                fontSize: '0.8rem',
              }}>
                This document exceeds the study
                text limit. Some content will
                not be included.
              </p>
            )}

            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
            }}>
              <button
                type="button"
                onClick={() =>
                  applyExtraction(pendingExtraction)
                }
                style={{
                  ...actionButtonStyle,
                  background: colors.primary,
                  color: colors.primaryText,
                }}
              >
                Replace Note
              </button>

              <button
                type="button"
                onClick={discardExtraction}
                style={actionButtonStyle}
              >
                Keep Existing Note
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Manual or extracted study material */}

      <label
        htmlFor="study-note"
        style={{
          display: 'block',
          color: colors.text,
          fontSize: '0.9rem',
          fontWeight: '500',
          marginBottom: '8px',
          textAlign: 'left',
        }}
      >
        Your note or topic
      </label>

      <textarea
        id="study-note"
        name="note"
        style={textareaStyle}
        value={note}
        onChange={e => onChange(e.target.value)}
        placeholder="E.g. Law of Contract..."
        maxLength={MAX_NOTE_LENGTH}
        aria-describedby="note-counter"
        disabled={busy || Boolean(pendingExtraction)}
        required
      />

      <p
        id="note-counter"
        style={{
          textAlign: 'right',
          fontSize: '0.8rem',
          color: characterCount >= MAX_NOTE_LENGTH
            ? colors.danger
            : colors.textMuted,
          marginTop: '6px',
          marginBottom: '16px',
        }}
      >
        {characterCount.toLocaleString()} /{' '}
        {MAX_NOTE_LENGTH.toLocaleString()} characters
      </p>

      {loading && (
        <p
          role="status"
          style={{
            color: colors.textMuted,
            fontSize: '0.85rem',
            textAlign: 'center',
            marginBottom: '14px',
          }}
        >
          Thinkora is preparing your explanation
          and practice questions. Please wait.
        </p>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        style={btnStyle}
      >
        {loading ? 'Analyzing...' : 'Explain This'}
      </button>

      <button
        type="button"
        onClick={onBack}
        disabled={busy}
        style={linkBtn}
      >
        Back
      </button>
    </form>
  );
}
