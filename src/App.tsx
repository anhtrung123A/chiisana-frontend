// src/App.tsx
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LineCallback from "./pages/LineCallback";
import LoginPage from "./pages/LoginPage";
import Home from "./pages/Home";
import Account from "./pages/Account";
import { Toaster } from "react-hot-toast";
import AccountAddress from "./pages/AccountAddress";
import RegisterPage from "./pages/RegisterPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />}></Route>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/account" element={<Account />} />
        <Route path="/account/address" element={<AccountAddress />} />
        <Route path="/account/register" element={<RegisterPage />} />
        <Route path="/account/recover" element={<ResetPasswordPage />} />
        <Route path="/line/callback" element={<LineCallback />} />
      </Routes>
      <Toaster position="top-center" reverseOrder={false} />
    </Router>
  );
}
