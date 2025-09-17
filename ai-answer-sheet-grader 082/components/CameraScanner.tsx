import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Spinner } from './Spinner';

interface CameraScannerProps {
  onCapture: (file: File) => void;
  onClose: () => void;
}

export const CameraScanner: React.FC<CameraScannerProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoTrackRef = useRef<MediaStreamTrack | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isFocusSupported, setIsFocusSupported] = useState(false);
  const [isZoomSupported, setIsZoomSupported] = useState(false);
  const [zoomRange, setZoomRange] = useState<{ min: number; max: number } | null>(null);
  const [currentZoom, setCurrentZoom] = useState(1);
  const initialPinchDistance = useRef<number>(0);
  const startZoom = useRef<number>(1);

  useEffect(() => {
    let stream: MediaStream | null = null;
    const startCamera = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Camera not supported on this browser.");
        }
        stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment' } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          const track = stream.getVideoTracks()[0];
          if (track) {
            videoTrackRef.current = track;
            // Check for capabilities and update state
            const capabilities = track.getCapabilities();
            // FIX: Cast to any to access properties which may not be in default TS types.
            if ((capabilities as any).focusMode) {
              setIsFocusSupported(true);
            }
            if ((capabilities as any).zoom) {
              setIsZoomSupported(true);
              const zoomCaps = (capabilities as any).zoom;
              setZoomRange({ min: zoomCaps.min, max: zoomCaps.max });
              setCurrentZoom(zoomCaps.min);
            }
          }
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        setError(err instanceof Error ? err.message : "Could not access the camera.");
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleFocus = useCallback(() => {
    if (videoTrackRef.current && isFocusSupported) {
      // FIX: Cast constraint to any to use focusMode, which may not be in default TS types.
      videoTrackRef.current.applyConstraints({
        advanced: [{ focusMode: 'continuous' } as any]
      }).catch(e => console.error("Failed to apply focus constraints:", e));
    }
  }, [isFocusSupported]);

  const handleCapture = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    setIsCapturing(true);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const context = canvas.getContext('2d');
    if (context) {
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], `scan-${Date.now()}.jpg`, { type: 'image/jpeg' });
          onCapture(file);
        } else {
            setError("Could not capture image.");
            setIsCapturing(false);
        }
      }, 'image/jpeg', 0.95);
    } else {
        setError("Could not get canvas context.");
        setIsCapturing(false);
    }
  }, [onCapture]);

  const getPinchDistance = (touches: React.TouchList) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handleTouchStart = useCallback((event: React.TouchEvent<HTMLVideoElement>) => {
    if (event.touches.length === 2 && isZoomSupported) {
      initialPinchDistance.current = getPinchDistance(event.touches);
      startZoom.current = currentZoom;
    }
  }, [isZoomSupported, currentZoom]);

  const handleTouchMove = useCallback((event: React.TouchEvent<HTMLVideoElement>) => {
    if (event.touches.length === 2 && isZoomSupported && videoTrackRef.current && zoomRange && initialPinchDistance.current > 0) {
      event.preventDefault(); // Prevent page scrolling during pinch
      const newPinchDistance = getPinchDistance(event.touches);
      const ratio = newPinchDistance / initialPinchDistance.current;
      
      let newZoom = startZoom.current * ratio;
      
      // Clamp the zoom value within the supported range
      newZoom = Math.max(zoomRange.min, Math.min(zoomRange.max, newZoom));
      
      // Apply constraints only if the zoom level has changed
      if (newZoom !== currentZoom) {
          (videoTrackRef.current.applyConstraints({
              advanced: [{ zoom: newZoom } as any]
          })).catch(e => console.error("Failed to apply zoom constraints:", e));
          setCurrentZoom(newZoom);
      }
    }
  }, [isZoomSupported, zoomRange, currentZoom]);
  
  const handleTouchEnd = useCallback(() => {
    initialPinchDistance.current = 0;
  }, []);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex flex-col items-center justify-center z-50 p-4">
      <div className="relative w-full max-w-lg bg-slate-800 rounded-lg shadow-xl overflow-hidden">
        {error && (
            <div className="p-4 text-center text-red-400 bg-red-900">{error}</div>
        )}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className={`w-full h-auto transition-opacity duration-300 ${isCapturing ? 'opacity-50' : 'opacity-100'}`}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        />
        <canvas ref={canvasRef} className="hidden" />
        {isCapturing && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-50">
                <Spinner />
                <p className="text-white mt-2">Processing...</p>
            </div>
        )}

        {isFocusSupported && (
            <button
                onClick={handleFocus}
                disabled={isCapturing}
                aria-label="Focus camera"
                className="absolute bottom-4 left-4 p-3 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-75 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-indigo-500"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5v-4m0 0h-4m4 0l-5-5" />
              </svg>
            </button>
        )}
        
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black to-transparent flex justify-center">
            <button
                onClick={handleCapture}
                disabled={isCapturing}
                aria-label="Capture photo"
                className="w-16 h-16 bg-white rounded-full border-4 border-slate-400 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-indigo-500"
            />
        </div>
        <button
            onClick={onClose}
            disabled={isCapturing}
            aria-label="Close scanner"
            className="absolute top-2 right-2 p-2 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-75 disabled:opacity-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};