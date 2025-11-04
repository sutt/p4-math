/**
 * Input Area Component
 * Text input and image upload for sending messages
 */

import React, { useState } from 'react';
import { ImageUpload } from '../Problem/ImageUpload';
import { uploadImage, type UploadProgress } from '../../services/imageUpload';
import { useAuth } from '../../contexts/AuthContext';
import './InputArea.css';

interface InputAreaProps {
  onSendMessage: (content: string, imageURL?: string, imagePreview?: string) => void;
  disabled?: boolean;
}

export const InputArea: React.FC<InputAreaProps> = ({ onSendMessage, disabled = false }) => {
  const [input, setInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);
  const { user } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedInput = input.trim();
    if ((!trimmedInput && !selectedFile) || disabled || isUploading) return;

    try {
      let imageURL: string | undefined;

      // Upload image if one is selected
      if (selectedFile) {
        setIsUploading(true);
        const result = await uploadImage(
          selectedFile,
          user?.uid,
          (progress: UploadProgress) => {
            setUploadProgress(progress.percentage);
          }
        );
        imageURL = result.downloadURL;
      }

      // Send message with image preview for processing animation
      onSendMessage(trimmedInput || 'Here is my math problem:', imageURL, imagePreview || undefined);

      // Reset form
      setInput('');
      setSelectedFile(null);
      setImagePreview(null);
      setUploadProgress(0);
      setShowImageUpload(false);
    } catch (error) {
      console.error('Failed to send message:', error);
      alert('Failed to upload image. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleImageSelected = (file: File) => {
    setSelectedFile(file);
    // Create preview URL for the image
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const toggleImageUpload = () => {
    setShowImageUpload(!showImageUpload);
    if (showImageUpload) {
      setSelectedFile(null);
      setImagePreview(null);
    }
  };

  return (
    <form className="input-area" onSubmit={handleSubmit}>
      {showImageUpload && (
        <ImageUpload
          onImageSelected={handleImageSelected}
          disabled={disabled || isUploading}
        />
      )}

      {isUploading && (
        <div className="upload-progress">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${uploadProgress}%` }} />
          </div>
          <span className="progress-text">Uploading... {uploadProgress}%</span>
        </div>
      )}

      <div className="input-controls">
        <button
          type="button"
          className={`image-button ${showImageUpload ? 'active' : ''}`}
          onClick={toggleImageUpload}
          disabled={disabled || isUploading}
          title="Upload image"
        >
          <svg
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </button>

        <textarea
          className="message-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter your math problem or response..."
          disabled={disabled || isUploading}
          rows={3}
        />

        <button
          type="submit"
          className="send-button"
          disabled={disabled || isUploading || (!input.trim() && !selectedFile)}
        >
          {isUploading ? 'Uploading...' : 'Send'}
        </button>
      </div>
    </form>
  );
};
