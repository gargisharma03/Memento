
import { useEffect, useState } from 'react';
import { useCamera } from '../../shared/useCamera';
import { speak } from '../../shared/speech';
import { capture, loadModel } from './recognition';
import {
  deleteObject,
  listObjects,
  saveObject,
  type SavedObject,
} from './storage';

const NEEDED = 5;

export default function RegisterScreen() {
  const { videoRef, ready, error } = useCamera();

  const [name, setName] = useState('');
  const [shots, setShots] = useState<
    { embedding: number[]; thumbnail: string }[]
  >([]);
  const [saved, setSaved] = useState<SavedObject[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(
    'Hold the object in the middle of the camera.'
  );

  const say = (text: string) => {
    setStatus(text);
    speak(text, 0);
  };

  useEffect(() => {
    listObjects().then(setSaved).catch(() => {
      say('Could not load saved objects.');
    });

    loadModel().catch(() => {
      say('Recognition model did not load. Check your internet.');
    });
  }, []);

  async function takePhoto() {
    if (!videoRef.current || busy) return;

    setBusy(true);

    try {
      const shot = await capture(videoRef.current);
      const next = [...shots, shot];

      setShots(next);

      say(
        next.length < NEEDED
          ? `Photo ${next.length} of ${NEEDED}. Turn the object slightly.`
          : 'All photos taken. Enter a name and save.'
      );
    } catch {
      say('Could not take the photo. Try again.');
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    if (shots.length < NEEDED || !name.trim() || busy) return;

    setBusy(true);

    try {
      await saveObject({
        id: crypto.randomUUID(),
        name: name.trim(),
        thumbnail: shots[0].thumbnail,
        embeddings: shots.map((s) => s.embedding),
      });

      say(`${name.trim()} saved.`);
      setName('');
      setShots([]);
      setSaved(await listObjects());
    } catch {
      say('Could not save. Storage may be full.');
    } finally {
      setBusy(false);
    }
  }

  async function removeObject(id: string) {
    try {
      await deleteObject(id);
      setSaved(await listObjects());
    } catch {
      say('Could not delete object.');
    }
  }

  return (
    <section>
      <h1>Register object</h1>

      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        aria-label="Camera preview"
      />

      <p role="status">{error || status}</p>

      <button
        type="button"
        onClick={takePhoto}
        disabled={!ready || busy || shots.length >= NEEDED}
      >
        Take photo ({shots.length}/{NEEDED})
      </button>

      <label htmlFor="object-name">Object name</label>

      <input
        id="object-name"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="House keys"
      />

      <button
        type="button"
        onClick={save}
        disabled={shots.length < NEEDED || !name.trim() || busy}
      >
        Save object
      </button>

      <h2>Saved objects</h2>

      {saved.length === 0 ? (
        <p>No objects yet.</p>
      ) : (
        <ul>
          {saved.map((o) => (
            <li key={o.id}>
              <img
                src={o.thumbnail}
                alt={o.name}
                width={56}
                height={56}
              />

              <span>{o.name}</span>

              <button
                type="button"
                onClick={() => removeObject(o.id)}
              >
                Delete {o.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
