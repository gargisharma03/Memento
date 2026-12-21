import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { captureFrame, startCamera, stopCamera } from "../services/camera";
import { speak, stopSpeech } from "../services/audio";
import { extractTextFromCanvas } from "../modules/application-guide/ocr";

const primaryBtnStyle = {
  width: "100%",
  padding: "1.25rem",
  fontSize: "1.25rem",
  fontWeight: 700,
  backgroundColor: "#111",
  color: "#fff",
  border: "none",
  borderRadius: "12px",
  cursor: "pointer",
};

const secondaryBtnStyle = {
  width: "100%",
  padding: "1rem",
  fontSize: "1.1rem",
  fontWeight: 600,
  backgroundColor: "#fff",
  color: "#111",
  border: "2px solid #111",
  borderRadius: "12px",
  cursor: "pointer",
};

export default function ApplicationGuide() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraReady, setCameraReady] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [statusMessage, setStatusMessage] = useState("Starting camera...");
  const [rawText, setRawText] = useState("");
  const [lastSpoken, setLastSpoken] = useState(
    "Application Guide ready. Point your camera at the appliance panel and tap Scan Appliance."
  );

  const announce = (message: string, interrupt = true) => {
    setStatusMessage(message);
    setLastSpoken(message);
    speak(message, { interrupt });
  };

  useEffect(() => {
    let active = true;

    async function initCamera() {
      if (!videoRef.current) return;
      try {
        const stream = await startCamera(videoRef.current, "environment");
        if (!active) {
          stopCamera(stream);
          return;
        }
        streamRef.current = stream;
        setCameraReady(true);
        setStatusMessage("Camera ready. Point at the appliance panel and tap Scan Appliance.");
      } catch (err) {
            const message = err instanceof Error ? err.message : "Could not access the camera.";
            const errorText = `Camera error: ${message}`;
            setStatusMessage(errorText);
            setLastSpoken(errorText);
        }
    }

    initCamera();

    return () => {
      active = false;
      stopCamera(streamRef.current);
      streamRef.current = null;
      stopSpeech();
    };
  }, []);

  const handleScan = async () => {
    if (!videoRef.current || !cameraReady || isScanning) return;

    setIsScanning(true);
    setRawText("");
    announce("Scanning appliance panel. Please hold steady.");

    try {
      const frame = captureFrame(videoRef.current);
      const text = await extractTextFromCanvas(frame);

      console.log("Raw OCR output:", text);
      setRawText(text);

      if (!text) {
        announce("No text detected. Move closer, improve lighting, and tap Scan Appliance again.");
      } else {
        announce(`Scan complete. Text extracted: ${text}`);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "OCR failed.";
      announce(`Could not scan appliance: ${message}`);
    } finally {
      setIsScanning(false);
    }
  };

  const handleRepeat = () => {
    speak(lastSpoken, { interrupt: true });
  };

  const handleStopSpeaking = () => {
    stopSpeech();
    setStatusMessage("Speech stopped.");
  };

  return (
    <main
      style={{
        padding: "1rem",
        maxWidth: "540px",
        margin: "0 auto",
        display: "grid",
        gap: "1rem",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ margin: 0, fontSize: "1.6rem" }}>Application Guide</h1>
        <Link to="/" aria-label="Go back to Home" style={{ fontSize: "1rem", fontWeight: 600 }}>
          Home
        </Link>
      </div>

      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        aria-label="Live camera preview for scanning appliance panels"
        style={{
          width: "100%",
          borderRadius: "12px",
          backgroundColor: "#000",
          aspectRatio: "4 / 3",
          objectFit: "cover",
        }}
      />

      <button
        type="button"
        onClick={handleScan}
        disabled={!cameraReady || isScanning}
        aria-label="Scan Appliance control panel"
        style={{
          ...primaryBtnStyle,
          opacity: !cameraReady || isScanning ? 0.6 : 1,
        }}
      >
        {isScanning ? "Scanning..." : "Scan Appliance"}
      </button>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
        <button
          type="button"
          onClick={handleRepeat}
          aria-label="Repeat last spoken instruction"
          style={secondaryBtnStyle}
        >
          Repeat Instructions
        </button>

        <button
          type="button"
          onClick={handleStopSpeaking}
          aria-label="Stop speaking"
          style={secondaryBtnStyle}
        >
          Stop Speaking
        </button>
      </div>

      <section
        aria-live="polite"
        style={{
          padding: "0.9rem",
          borderRadius: "10px",
          backgroundColor: "#f3f4f6",
          color: "#111",
          fontSize: "1rem",
        }}
      >
        <strong>Status:</strong> {statusMessage}
      </section>

      {rawText && (
        <section
          style={{
            padding: "0.9rem",
            borderRadius: "10px",
            border: "1px solid #d1d5db",
            fontSize: "0.95rem",
            whiteSpace: "pre-wrap",
          }}
        >
          <strong>Raw OCR Text:</strong>
          <p style={{ margin: "0.5rem 0 0" }}>{rawText}</p>
        </section>
      )}
    </main>
  );
}