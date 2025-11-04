/**
 * ImageProcessing Component
 * Displays a visual animation while image is being processed by Vision API
 */

import { useEffect, useState } from 'react';
import './ImageProcessing.css';

interface ImageProcessingProps {
  /** Processing duration in milliseconds (default: 3000ms) */
  duration?: number;
  /** Image preview URL to display while processing */
  imagePreview?: string;
}

export function ImageProcessing({ duration = 3000, imagePreview }: ImageProcessingProps) {
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<'analyzing' | 'extracting' | 'finalizing'>('analyzing');

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const newProgress = Math.min((elapsed / duration) * 100, 100);
      setProgress(newProgress);

      // Update stage based on progress
      if (newProgress < 33) {
        setStage('analyzing');
      } else if (newProgress < 66) {
        setStage('extracting');
      } else {
        setStage('finalizing');
      }

      if (newProgress >= 100) {
        clearInterval(interval);
      }
    }, 50); // Update every 50ms for smooth animation

    return () => clearInterval(interval);
  }, [duration]);

  const stageMessages = {
    analyzing: '🔍 Analyzing image...',
    extracting: '📝 Extracting math problem...',
    finalizing: '✨ Finalizing...',
  };

  return (
    <div className="image-processing">
      <div className="image-processing-container">
        {/* Image Preview */}
        {imagePreview && (
          <div className="image-processing-preview">
            <img src={imagePreview} alt="Processing" />
            <div className="image-processing-overlay">
              <div className="scanning-line" />
            </div>
          </div>
        )}

        {/* Progress Section */}
        <div className="image-processing-content">
          {/* Stage Message */}
          <div className="image-processing-stage">
            {stageMessages[stage]}
          </div>

          {/* Progress Bar */}
          <div className="progress-bar-container">
            <div
              className="progress-bar-fill"
              style={{ width: `${progress}%` }}
            />
            <div className="progress-bar-shimmer" />
          </div>

          {/* Progress Percentage */}
          <div className="image-processing-percentage">
            {Math.round(progress)}%
          </div>

          {/* Animated Dots */}
          <div className="processing-dots">
            <span className="dot" />
            <span className="dot" />
            <span className="dot" />
          </div>
        </div>
      </div>
    </div>
  );
}
