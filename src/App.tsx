import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ClaimPage } from "@/pages/ClaimPage";
import { LandingPage } from "@/pages/LandingPage";
import { OwnerPage } from "@/pages/OwnerPage";
import { WaitlistPage } from "@/pages/WaitlistPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/owner" element={<OwnerPage />} />
        <Route path="/waitlist" element={<WaitlistPage />} />
        <Route path="/claim/:slotId" element={<ClaimPage />} />
      </Routes>
    </BrowserRouter>
  );
}