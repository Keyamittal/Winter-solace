import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import LandingPage from "./pages/LandingPage";
import ElderSupportPage from "./pages/ElderSupportPage";
import RequestHelpPage from "./pages/RequestHelpPage";
import ReportNeedPage from "./pages/ReportNeedPage";
import ShareWarmthPage from "./pages/ShareWarmthPage";
import VolunteerPage from "./pages/VolunteerPage";
import GenerationsPage from "./pages/GenerationsPage";
import ImpactPage from "./pages/ImpactPage";
import LoginPage from "./pages/LoginPage";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/elder" element={<ElderSupportPage />} />
          <Route path="/request" element={<RequestHelpPage />} />
          <Route path="/report" element={<ReportNeedPage />} />
          <Route path="/share" element={<ShareWarmthPage />} />
          <Route path="/volunteer" element={<VolunteerPage />} />
          <Route path="/generations" element={<GenerationsPage />} />
          <Route path="/impact" element={<ImpactPage />} />
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
