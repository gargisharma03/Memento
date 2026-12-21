
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import ObjectGuide from "./pages/ObjectGuide";
import ApplicationGuide from "./pages/ApplicationGuide";

import RegisterScreen from "./modules/object/RegisterScreen";
import FindScreen from "./modules/object/FindScreen";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/object-guide" element={<ObjectGuide />} />
        <Route path="/application-guide" element={<ApplicationGuide />} />

        <Route path="/register" element={<RegisterScreen />} />
        <Route path="/find" element={<FindScreen />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
