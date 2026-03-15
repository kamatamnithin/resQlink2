import { useState, useEffect, useCallback } from 'react';
import { notificationService } from '../utils/notifications';

interface FallDetectionOptions {
  threshold?: number;
  onFallDetected?: () => void;
  onCountdownComplete?: () => void;
  enabled?: boolean;
}

export function useFallDetection({
  threshold = 20,
  onFallDetected,
  onCountdownComplete,
  enabled = true,
}: FallDetectionOptions = {}) {
  const [isFallDetected, setIsFallDetected] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [lastAcceleration, setLastAcceleration] = useState<number>(0);

  // Cancel fall detection countdown
  const cancelFallDetection = useCallback(() => {
    setIsFallDetected(false);
    setCountdown(null);
  }, []);

  // Handle device motion
  useEffect(() => {
    if (!enabled) return;

    const handleDeviceMotion = (event: DeviceMotionEvent) => {
      const { accelerationIncludingGravity } = event;
      
      if (!accelerationIncludingGravity) return;

      const { x = 0, y = 0, z = 0 } = accelerationIncludingGravity;
      
      // Calculate total acceleration
      const acceleration = Math.sqrt(x * x + y * y + z * z);
      
      setLastAcceleration(acceleration);

      // Detect sudden changes in acceleration (potential fall)
      const accelerationChange = Math.abs(acceleration - lastAcceleration);
      
      if (accelerationChange > threshold && !isFallDetected) {
        setIsFallDetected(true);
        setCountdown(3);
        onFallDetected?.();
        
        // Send notification
        notificationService.sendEmergencyAlert(
          'Fall detected! Emergency will be triggered in 3 seconds. Cancel if you\'re okay.',
          'high'
        );
      }
    };

    // Request motion permission for iOS 13+
    if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
      (DeviceMotionEvent as any).requestPermission()
        .then((permissionState: string) => {
          if (permissionState === 'granted') {
            window.addEventListener('devicemotion', handleDeviceMotion);
          }
        })
        .catch(console.error);
    } else {
      // Non-iOS devices or older iOS versions
      window.addEventListener('devicemotion', handleDeviceMotion);
    }

    return () => {
      window.removeEventListener('devicemotion', handleDeviceMotion);
    };
  }, [enabled, threshold, lastAcceleration, isFallDetected, onFallDetected]);

  // Countdown timer
  useEffect(() => {
    if (countdown === null || countdown <= 0) {
      if (countdown === 0) {
        onCountdownComplete?.();
      }
      return;
    }

    const timer = setTimeout(() => {
      setCountdown(countdown - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, onCountdownComplete]);

  return {
    isFallDetected,
    countdown,
    cancelFallDetection,
    lastAcceleration,
  };
}
