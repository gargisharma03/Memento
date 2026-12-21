
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { startCamera, stopCamera } from "../services/camera";
import "./ObjectGuide.css";

export default function ObjectGuide() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraError, setCameraError] = useState("");

  useEffect(() => {
    let active = true;

    async function openCamera() {
      if (!videoRef.current) return;

      try {
        const stream = await startCamera(videoRef.current);

        if (!active) {
          stopCamera(stream);
          return;
        }

        streamRef.current = stream;
      } catch (error) {
        if (active) {
          setCameraError(
            error instanceof Error
              ? error.message
              : "Unable to access the camera."
          );
        }
      }
    }

    openCamera();

    return () => {
      active = false;
      stopCamera(streamRef.current);
      streamRef.current = null;
    };
  }, []);

  return (
    <main className="object-page">
      <header className="object-header">
        <Link to="/" className="object-logo">
          Memento
        </Link>

        <Link to="/" className="object-back">
          ← Home
        </Link>
      </header>

      <section className="object-dashboard">
        <div className="object-heading">
          <span>OBJECT GUIDE</span>
          <h1>Object Scanner</h1>
        </div>

        <div className="camera-panel">
          <div className="camera-top">
            <span className="camera-status">
              <span className="status-dot" />
              LIVE CAMERA
            </span>
            <span className="camera-label">Memento Vision</span>
          </div>

          <div className="camera-view">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
            />

            {cameraError && (
              <div className="camera-error">
                <span>Camera unavailable</span>
                <p>{cameraError}</p>
                <p>Allow camera access and refresh the page.</p>
              </div>
            )}

            {!cameraError && (
              <div className="camera-frame">
                <span className="corner top-left" />
                <span className="corner top-right" />
                <span className="corner bottom-left" />
                <span className="corner bottom-right" />
              </div>
            )}
          </div>

          <div className="camera-bottom">
            <span>Position an object in front of the camera</span>
          </div>
        </div>

        <div className="object-actions">
          <Link to="/register" className="object-action register-action">
            <span className="action-icon">＋</span>
            <span className="action-content">
              <strong>Register Object</strong>
              <small>Save a new object</small>
            </span>
            <span className="action-arrow">→</span>
          </Link>

          <Link to="/find" className="object-action find-action">
            <span className="action-icon">⌕</span>
            <span className="action-content">
              <strong>Find Object</strong>
              <small>Recognise a saved object</small>
            </span>
            <span className="action-arrow">→</span>
          </Link>
        </div>
      </section>

      <footer className="object-footer">
        Memento · Your belongings, remembered.
      </footer>
    </main>
  );
}
