import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import ObjectGuide from "./pages/ObjectGuide";
import ApplicationGuide from "./pages/ApplicationGuide";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/object-guide" element={<ObjectGuide />} />
        <Route path="/application-guide" element={<ApplicationGuide />} />
      </Routes>
    </BrowserRouter>
  );
}