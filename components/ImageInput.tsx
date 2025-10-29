import React, { useState, useCallback, useRef, useEffect } from 'react';
import type { ImageData } from '../types';
import { fileToBase64 } from '../utils/imageUtils';
import { Icon } from './Icon';

interface ImageInputProps {
  onImageReady: (imageData: ImageData | null) => void;
  label: string;
  instruction: string;
  iconType: 'person' | 'shirt';
}

export const ImageInput: React.FC<ImageInputProps> = ({ onImageReady, label, instruction, iconType }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const objectUrlRef = useRef<string | null>(null);


  const handleFileChange = useCallback(async (file: File | null) => {
    // Clean up previous object URL
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    if (!file) {
      setPreview(null);
      onImageReady(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }
    
    // Loosened validation to allow files with empty mime type (e.g., HEIC on some browsers)
    if (file.type && !file.type.startsWith('image/')) {
        alert('Please select an image file.');
        return;
    }

    try {
      const imageData = await fileToBase64(file);
      const objectUrl = URL.createObjectURL(file);
      objectUrlRef.current = objectUrl;
      setPreview(objectUrl);
      onImageReady(imageData);
    } catch (error) {
      console.error('Error processing file:', error);
      alert('There was an error processing your image.');
      onImageReady(null);
    }
  }, [onImageReady]);
  
  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  // Effect to handle camera stream
  useEffect(() => {
    if (isCameraOpen) {
      const getMedia = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: iconType === 'person' ? 'user' : 'environment' } 
          });
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (err) {
          console.error("Error accessing camera:", err);
          alert("Could not access camera. Please check permissions.");
          setIsCameraOpen(false);
        }
      };
      getMedia();
    } else {
      stopStream();
    }
    // Cleanup on unmount
    return () => {
      stopStream();
    };
  }, [isCameraOpen, stopStream, iconType]);
  
  // Cleanup object URL on component unmount
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const onDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
  };
  
  const onDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const onUploadButtonClick = () => {
    fileInputRef.current?.click();
  };
  
  const onCameraButtonClick = () => {
    setIsCameraOpen(true);
  };

  const handleCloseCamera = () => {
    setIsCameraOpen(false);
  };

  const handleCapture = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d')?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
      
      canvas.toBlob((blob) => {
        if (blob) {
          const capturedFile = new File([blob], `capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
          handleFileChange(capturedFile);
        }
        handleCloseCamera();
      }, 'image/jpeg', 0.95);
    }
  }, [handleFileChange]);

  const handleRemoveClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    handleFileChange(null);
  }

  return (
    <div>
      <label className="block text-sm font-bold text-gray-700 mb-1">{label}</label>
      <p className="text-xs text-gray-500 mb-2">{instruction}</p>
      
      <div className="relative">
        <label 
          className={`group flex justify-center items-center w-full h-48 px-4 transition bg-white border-2 border-gray-300 border-dashed rounded-md appearance-none cursor-pointer hover:border-gray-400 focus:outline-none`}
          onDragOver={onDragOver}
          onDrop={onDrop}
        >
          {preview ? (
            <img src={preview} alt="Preview" className="w-full h-full object-contain rounded-md" />
          ) : (
            <div className="flex flex-col items-center justify-center text-center">
              <Icon type={iconType} className="w-10 h-10 text-gray-400" />
              <span className="mt-2 block text-sm font-medium text-gray-600">
                Drag &amp; drop or <button type="button" onClick={onUploadButtonClick} className="font-semibold text-cyan-500 hover:underline focus:outline-none">click to upload</button>
              </span>
               <button type="button" onClick={onCameraButtonClick} className="mt-2 text-sm font-medium text-cyan-500 hover:underline focus:outline-none flex items-center gap-1.5">
                <Icon type="camera" className="w-5 h-5" />
                <span>Use Camera</span>
              </button>
            </div>
          )}
          <input 
            ref={fileInputRef}
            type="file" 
            accept="image/*"
            onChange={(e) => handleFileChange(e.target.files ? e.target.files[0] : null)}
            className="hidden" 
          />
        </label>
        {preview && (
          <button 
            onClick={handleRemoveClick}
            aria-label="Remove image"
            className="absolute top-2 right-2 z-10 bg-gray-800/60 text-white rounded-full p-1.5 hover:bg-gray-900/80 transition-all duration-200"
          >
            <Icon type="close" className="w-4 h-4" />
          </button>
        )}
      </div>

       {isCameraOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-80 z-50 flex flex-col items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="camera-modal-title"
        >
          <h2 id="camera-modal-title" className="sr-only">Camera View</h2>
          <div className="relative w-full max-w-lg">
            <video ref={videoRef} autoPlay playsInline className="w-full rounded-lg shadow-lg aspect-[4/3] object-cover bg-gray-900"></video>
             <button 
                onClick={handleCloseCamera}
                aria-label="Close camera view"
                className="absolute top-3 right-3 z-10 bg-black/50 text-white rounded-full p-2 hover:bg-black/75 transition-all duration-200"
              >
                <Icon type="close" className="w-5 h-5" />
              </button>
          </div>
          <canvas ref={canvasRef} className="hidden"></canvas>
          <div className="mt-6 flex flex-col items-center gap-4">
            <button 
              onClick={handleCapture} 
              className="w-20 h-20 rounded-full bg-white flex items-center justify-center ring-4 ring-white/50 hover:scale-105 transition-transform"
              aria-label="Take picture"
            >
                <div className="w-16 h-16 rounded-full bg-white ring-2 ring-gray-900"></div>
            </button>
            <p className="text-white font-medium">Tap button to capture</p>
          </div>
        </div>
      )}
    </div>
  );
};