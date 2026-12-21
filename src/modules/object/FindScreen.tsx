import { useEffect, useState } from 'react';
import { useCamera } from '../../shared/useCamera';
import { speak } from '../../shared/speech';
import { recognise } from './recognition';
import { listObjects } from './storage';

export default function FindScreen() {
  const { videoRef, ready, error } = useCamera();
  const [status, setStatus] = useState('Loading…');

  useEffect(() => {
    if (!ready) return;
    let stopped = false;
    let timer: number;
    let previous = '';

    async function run() {
      const objects = await listObjects();
      if (stopped) return;
      if (!objects.length) {
        setStatus('No objects saved. Register one first.');
        speak('No objects saved. Register one first.');
        return;
      }
      setStatus('Looking. Move the camera slowly.');
      speak('Looking. Move the camera slowly.');

      async function scan() {
        try {
          const match = await recognise(videoRef.current!, objects);
          if (stopped) return;
          // Announce only after two matching frames, to reduce false alarms.
          if (match && match.name === previous) {
            const where = match.direction === 'ahead' ? 'ahead' : `to your ${match.direction}`;
            const text = `${match.name}, ${where}`;
            setStatus(text);
            speak(text);
          } else if (!match) {
            setStatus('Looking…');
          }
          previous = match?.name ?? '';
          timer = window.setTimeout(scan, 500);
        } catch {
          if (stopped) return;
          setStatus('Recognition failed. Check your internet and reopen this screen.');
          speak('Recognition failed.');
        }
      }
      scan();
    }
    run();

    return () => {
      stopped = true;
      clearTimeout(timer);
      speechSynthesis.cancel();
    };
  }, [ready, videoRef]);

  return (
    <section>
      <h1>Find object</h1>
      <video ref={videoRef} playsInline muted aria-label="Camera preview" />
      <p className="result" role="status">{error || status}</p>
    </section>
  );
}
