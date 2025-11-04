import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import type { UploadTask } from 'firebase/storage';
import { storage } from './firebase';

export interface UploadProgress {
  bytesTransferred: number;
  totalBytes: number;
  percentage: number;
}

export interface UploadResult {
  downloadURL: string;
  path: string;
}

/**
 * Upload an image to Firebase Storage
 * @param file The file to upload
 * @param userId Optional user ID for organizing uploads
 * @param onProgress Optional callback for upload progress
 * @returns Promise with download URL and storage path
 */
export async function uploadImage(
  file: File,
  userId?: string,
  onProgress?: (progress: UploadProgress) => void
): Promise<UploadResult> {
  // Generate unique filename
  const timestamp = Date.now();
  const randomId = Math.random().toString(36).substring(2, 9);
  const fileExtension = file.name.split('.').pop();
  const fileName = `${timestamp}_${randomId}.${fileExtension}`;

  // Organize by user if userId provided
  const path = userId
    ? `problem-images/${userId}/${fileName}`
    : `problem-images/anonymous/${fileName}`;

  // Create storage reference
  const storageRef = ref(storage, path);

  // Start upload
  const uploadTask: UploadTask = uploadBytesResumable(storageRef, file);

  return new Promise((resolve, reject) => {
    uploadTask.on(
      'state_changed',
      (snapshot) => {
        // Track progress
        const progress: UploadProgress = {
          bytesTransferred: snapshot.bytesTransferred,
          totalBytes: snapshot.totalBytes,
          percentage: Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100),
        };
        onProgress?.(progress);
      },
      (error) => {
        // Handle errors
        console.error('Upload error:', error);
        reject(new Error(`Upload failed: ${error.message}`));
      },
      async () => {
        // Upload complete, get download URL
        try {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          resolve({
            downloadURL,
            path,
          });
        } catch (error) {
          reject(new Error('Failed to get download URL'));
        }
      }
    );
  });
}

/**
 * Validate file before upload
 */
export function validateImageFile(file: File): { valid: boolean; error?: string } {
  const MAX_SIZE = 10 * 1024 * 1024; // 10MB
  const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Invalid file type. Please upload JPG, PNG, or WebP images.',
    };
  }

  if (file.size > MAX_SIZE) {
    return {
      valid: false,
      error: 'File is too large. Maximum size is 10MB.',
    };
  }

  return { valid: true };
}
