import { Link } from "react-router-dom";

const buttonStyle = {
  display: "block",
  padding: "1.5rem",
  fontSize: "1.4rem",
  fontWeight: 700,
  backgroundColor: "#111",
  color: "#fff",
  textAlign: "center" as const,
  borderRadius: "12px",
  textDecoration: "none",
};

export default function Home() {
  return (
    <main
      style={{
        padding: "1.5rem",
        display: "grid",
        gap: "1rem",
        maxWidth: "480px",
        margin: "0 auto",
      }}
    >
      <h1 style={{ fontSize: "2rem", margin: 0 }}>Memento</h1>
      <Link to="/object-guide" aria-label="Open Object Guide" style={buttonStyle}>
        Object Guide
      </Link>
      <Link
        to="/application-guide"
        aria-label="Open Application Guide"
        style={buttonStyle}
      >
        Application Guide
      </Link>
    </main>
  );
}