/**
 * useFileHash.js
 * Manages file selection, drag-drop, hashing state, and result.
 */
import { useState, useCallback, useRef } from 'react';
import { hashFile, formatFileSize } from '../utils/hashFile';

export const FILE_STATE = {
  IDLE: 'idle',
  HASHING: 'hashing',
  READY: 'ready',
  ERROR: 'error',
};

const ACCEPTED_TYPES = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const ACCEPTED_EXTENSIONS = ['.pdf', '.docx', '.jpg', '.jpeg', '.png', '.webp'];
const MAX_SIZE_MB = 50;

function validateFile(file) {
  if (!file) return 'No file selected';
  if (file.size > MAX_SIZE_MB * 1024 * 1024) {
    return `File too large. Maximum size is ${MAX_SIZE_MB}MB.`;
  }
  const ext = '.' + file.name.split('.').pop().toLowerCase();
  if (!ACCEPTED_EXTENSIONS.includes(ext)) {
    return `Unsupported file type. Accepted: PDF, DOCX, JPG, PNG.`;
  }
  return null;
}

export function useFileHash() {
  const [fileState, setFileState] = useState(FILE_STATE.IDLE);
  const [file, setFile] = useState(null);
  const [hash, setHash] = useState(null);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const processFile = useCallback(async (selectedFile) => {
    const validationError = validateFile(selectedFile);
    if (validationError) {
      setError(validationError);
      setFileState(FILE_STATE.ERROR);
      return;
    }

    setFile(selectedFile);
    setHash(null);
    setError(null);
    setFileState(FILE_STATE.HASHING);

    try {
      const digest = await hashFile(selectedFile);
      setHash(digest);
      setFileState(FILE_STATE.READY);
    } catch (err) {
      setError('Failed to compute file hash. Please try again.');
      setFileState(FILE_STATE.ERROR);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) processFile(dropped);
  }, [processFile]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback((e) => {
    const selected = e.target.files[0];
    if (selected) processFile(selected);
  }, [processFile]);

  const openFilePicker = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const reset = useCallback(() => {
    setFile(null);
    setHash(null);
    setError(null);
    setFileState(FILE_STATE.IDLE);
    setIsDragging(false);
    if (inputRef.current) inputRef.current.value = '';
  }, []);

  return {
    fileState,
    file,
    hash,
    error,
    isDragging,
    inputRef,
    fileSize: file ? formatFileSize(file.size) : null,
    handleDrop,
    handleDragOver,
    handleDragLeave,
    handleInputChange,
    openFilePicker,
    reset,
  };
}
