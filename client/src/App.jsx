import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Snowfall from "./components/common/Snowfall";
import WinterScene from "./components/common/WinterScene";
import LandingPage from "./pages/LandingPage";
import ElderSupportPage from "./pages/ElderSupportPage";
import RequestHelpPage from "./pages/RequestHelpPage";
import ReportNeedPage from "./pages/ReportNeedPage";
import ShareWarmthPage from "./pages/ShareWarmthPage";
import VolunteerPage from "./pages/VolunteerPage";
import ImpactPage from "./pages/ImpactPage";
import LoginPage from "./pages/LoginPage";

function App() {
  return (
    <AuthProvider>
      <WinterScene />
      <Snowfall />
      <div className="relative z-10">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/elder" element={<ElderSupportPage />} />
            <Route path="/request" element={<RequestHelpPage />} />
            <Route path="/report" element={<ReportNeedPage />} />
            <Route path="/share" element={<ShareWarmthPage />} />
            <Route path="/volunteer" element={<VolunteerPage />} />
            <Route path="/impact" element={<ImpactPage />} />
            <Route path="/login" element={<LoginPage />} />
          </Routes>
        </BrowserRouter>
      </div>
    </AuthProvider>
  );
}

export default App;
