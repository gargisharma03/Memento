import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { captureFrame, startCamera, stopCamera } from "../services/camera";
import { speak, stopSpeech } from "../services/audio";
import { extractTextFromCanvas } from "../modules/application-guide/ocr";
import {
  detectAppliance,
  type DetectionResult,
} from "../modules/application-guide/detection";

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
  padding: "0.95rem",
  fontSize: "1.05rem",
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
  const [detection, setDetection] = useState<DetectionResult | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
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
        setStatusMessage(
          "Camera ready. Align the panel inside the frame and tap Scan Appliance."
        );
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Could not access the camera.";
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
    setDetection(null);
    setStepIndex(0);
    announce("Scanning appliance panel. Please hold steady.");

    try {
      const frame = captureFrame(videoRef.current);
      const text = await extractTextFromCanvas(frame);

      console.log("Raw OCR output:", text);
      setRawText(text);

      if (!text) {
        announce(
          "No text detected. Move closer, improve lighting, and tap Scan Appliance again."
        );
        return;
      }

      const result = detectAppliance(text, 2);
      if (!result) {
        announce(
          "Couldn't identify a supported appliance clearly. Hold the camera closer and keep it steady, then tap Scan Appliance again."
        );
        return;
      }

      setDetection(result);
      const controlNames = result.matchedControls.map((c) => c.label);
      const summary =
        controlNames.length > 0
          ? `Detected ${result.appliance.name}. I found ${controlNames.join(", ")}. Tap Next Step to hear how to operate it.`
          : `Detected ${result.appliance.name}. Tap Next Step to hear how to operate it.`;
      announce(summary);
    } catch (err) {
      const message = err instanceof Error ? err.message : "OCR failed.";
      announce(`Could not scan appliance: ${message}`);
    } finally {
      setIsScanning(false);
    }
  };

  const handleNextStep = () => {
    if (!detection) return;
    const steps = detection.appliance.quickSteps;
    const nextIdx = Math.min(stepIndex + 1, steps.length - 1);
    setStepIndex(nextIdx);
    announce(`Step ${nextIdx + 1} of ${steps.length}: ${steps[nextIdx]}`);
  };

  const handlePrevStep = () => {
    if (!detection) return;
    const steps = detection.appliance.quickSteps;
    const prevIdx = Math.max(stepIndex - 1, 0);
    setStepIndex(prevIdx);
    announce(`Step ${prevIdx + 1} of ${steps.length}: ${steps[prevIdx]}`);
  };

  const handleControlExplain = (
    label: string,
    explanation: string,
    safetyNote?: string
  ) => {
    const message = safetyNote
      ? `${label}: ${explanation} Safety note: ${safetyNote}`
      : `${label}: ${explanation}`;
    announce(message);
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
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h1 style={{ margin: 0, fontSize: "1.6rem" }}>Application Guide</h1>
        <Link
          to="/"
          aria-label="Go back to Home"
          style={{ fontSize: "1rem", fontWeight: 600 }}
        >
          Home
        </Link>
      </div>

      <div style={{ position: "relative", width: "100%" }}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          aria-label="Live camera preview for scanning appliance panels"
          style={{
            width: "100%",
            display: "block",
            borderRadius: "12px",
            backgroundColor: "#000",
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "25%",
            left: "10%",
            width: "80%",
            height: "50%",
            border: "3px solid #facc15",
            borderRadius: "10px",
            boxSizing: "border-box",
            pointerEvents: "none",
          }}
        />
      </div>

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
          Repeat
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

      {detection && (
        <section
          style={{
            padding: "1rem",
            borderRadius: "12px",
            border: "2px solid #111",
            display: "grid",
            gap: "0.75rem",
          }}
        >
          <h2 style={{ margin: 0, fontSize: "1.3rem" }}>
            Detected: {detection.appliance.name}
          </h2>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <button
              type="button"
              onClick={handlePrevStep}
              disabled={stepIndex === 0}
              aria-label="Previous operating step"
              style={{
                ...secondaryBtnStyle,
                opacity: stepIndex === 0 ? 0.5 : 1,
              }}
            >
              Previous Step
            </button>
            <button
              type="button"
              onClick={handleNextStep}
              disabled={stepIndex >= detection.appliance.quickSteps.length - 1}
              aria-label="Next operating step"
              style={{
                ...primaryBtnStyle,
                padding: "0.95rem",
                fontSize: "1.05rem",
                opacity:
                  stepIndex >= detection.appliance.quickSteps.length - 1 ? 0.5 : 1,
              }}
            >
              Next Step
            </button>
          </div>

          <p style={{ margin: 0, fontSize: "1rem" }}>
            <strong>
              Step {stepIndex + 1} of {detection.appliance.quickSteps.length}:
            </strong>{" "}
            {detection.appliance.quickSteps[stepIndex]}
          </p>

          {detection.matchedControls.length > 0 && (
            <div style={{ display: "grid", gap: "0.5rem" }}>
              <strong>Detected Controls (tap to hear):</strong>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {detection.matchedControls.map((ctrl) => (
                  <button
                    key={ctrl.label}
                    type="button"
                    onClick={() =>
                      handleControlExplain(
                        ctrl.label,
                        ctrl.explanation,
                        ctrl.safetyNote
                      )
                    }
                    style={{
                      padding: "0.65rem 0.9rem",
                      fontSize: "0.95rem",
                      fontWeight: 600,
                      backgroundColor: "#e5e7eb",
                      color: "#111",
                      border: "1px solid #9ca3af",
                      borderRadius: "8px",
                      cursor: "pointer",
                    }}
                  >
                    {ctrl.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {rawText && (
        <details>
          <summary style={{ cursor: "pointer", fontWeight: 600 }}>
            Raw OCR Text (debug)
          </summary>
          <p
            style={{
              margin: "0.5rem 0 0",
              padding: "0.75rem",
              borderRadius: "8px",
              border: "1px solid #d1d5db",
              fontSize: "0.9rem",
              whiteSpace: "pre-wrap",
            }}
          >
            {rawText}
          </p>
        </details>
      )}
    </main>
  );
}