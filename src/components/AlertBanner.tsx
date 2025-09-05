import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AlertBannerProps {
  tier: 'WARN' | 'EVAC' | null;
  probability: number;
  onDismiss: () => void;
  soundEnabled: boolean;
}

const AlertBanner = ({ tier, probability, onDismiss, soundEnabled }: AlertBannerProps) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (tier) {
      setIsVisible(true);
      
      // Play siren sound for critical alerts
      if (soundEnabled && (tier === 'WARN' || tier === 'EVAC')) {
        playAlertSound(tier);
      }
    } else {
      setIsVisible(false);
    }
  }, [tier, soundEnabled]);

  const playAlertSound = (alertTier: 'WARN' | 'EVAC') => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Create a simple siren-like sound
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      // Different frequencies for different alert levels
      const baseFreq = alertTier === 'EVAC' ? 800 : 600;
      oscillator.frequency.setValueAtTime(baseFreq, audioContext.currentTime);
      
      // Create siren effect
      oscillator.frequency.exponentialRampToValueAtTime(
        baseFreq * 1.5, 
        audioContext.currentTime + 0.5
      );
      oscillator.frequency.exponentialRampToValueAtTime(
        baseFreq, 
        audioContext.currentTime + 1
      );
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);
      
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 1);
    } catch (error) {
      console.warn('Could not play alert sound:', error);
    }
  };

  if (!isVisible || !tier) return null;

  const bannerClass = tier === 'EVAC' ? 'alert-banner evac' : 'alert-banner warn';
  const urgencyText = tier === 'EVAC' ? 'IMMEDIATE EVACUATION REQUIRED' : 'HIGH RISK WARNING';

  return (
    <div className={bannerClass}>
      <div className="container mx-auto px-4 flex items-center justify-between">
        <div className="flex-1 text-center">
          <span className="font-bold text-xl">
            {urgencyText}: {tier} - {Math.round(probability * 100)}% Risk
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onDismiss}
          className="text-current hover:bg-white/20"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
};

export default AlertBanner;