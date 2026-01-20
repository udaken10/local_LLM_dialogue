import { useCallback } from 'react';

const useSoundEffects = () => {
  // Using URLs for public domain or simple tones if needed, 
  // but for better UX we can use base64 or synth-generated sounds.
  // For simplicity, we'll use a synthesizer-based approach if possible, 
  // or point to common sound assets.
  
  const playSound = useCallback((type) => {
    const context = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(context.destination);

    if (type === 'input') {
      // Short, high-pitched beep
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, context.currentTime);
      gainNode.gain.setValueAtTime(0.1, context.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.1);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.1);
    } else {
      // Lower, "received" sound
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(440, context.currentTime);
      gainNode.gain.setValueAtTime(0.1, context.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.2);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.2);
    }
  }, []);

  return { playSound };
};

export default useSoundEffects;
