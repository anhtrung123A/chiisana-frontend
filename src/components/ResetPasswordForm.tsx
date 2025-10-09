import { useState } from "react";
import toast from "react-hot-toast";

export default function ResetPasswordForm() {
  const [step, setStep] = useState<"email" | "otp" | "reset">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirm, setNewPasswordConfirm] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const API_BASE = "http://localhost:3000/api/v1";

  // Step 1 — Request OTP
  const handleRequestOtp = async () => {
    if (!email) {
      toast.error("Please enter your email");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/password_recovery`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) throw new Error("Failed to send OTP");

      toast.success("OTP sent to your email!");
      setStep("otp");
    } catch (err: any) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 2 — Verify OTP
  const handleVerifyOtp = async () => {
    if (!otp) {
      toast.error("Please enter OTP");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/password_recovery/verify_otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();
      if (!res.ok || !data.token) throw new Error(data.message || "Invalid OTP");

      setToken(data.token);
      toast.success("OTP verified!");
      setStep("reset");
    } catch (err: any) {
      toast.error(err.message || "OTP verification failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 3 — Reset Password
  const handleResetPassword = async () => {
    if (!newPassword || !newPasswordConfirm) {
      toast.error("Please enter both password fields");
      return;
    }
    if (newPassword !== newPasswordConfirm) {
      toast.error("Passwords do not match");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/password_recovery/recover`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: token,
          email,
          password: newPassword,
          password_confirmation: newPasswordConfirm,
        }),
      });

      if (!res.ok) throw new Error("Failed to reset password");

      toast.success("Password reset successfully!");
      setTimeout(() => (window.location.href = "/login?message=Password+has+been+updated+successfully"), 1000);
    } catch (err: any) {
      toast.error(err.message || "Password reset failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 shadow-lg rounded-lg w-[420px] p-8">
      <h2 className="text-[28px] spacing-[1px] text-[#292929] text-center mb-6">
        Reset Password
      </h2>

      {step === "email" && (
        <>
          <p className="text-sm text-gray-600 mb-4">
            Enter your email to receive a verification code.
          </p>
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-black w-full px-3 py-2 mb-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
          <button
            onClick={handleRequestOtp}
            disabled={isSubmitting}
            className="w-full bg-[#2f9ae0] text-white py-2 rounded-[30px] hover:opacity-90 transition disabled:opacity-50"
          >
            {isSubmitting ? "Sending..." : "Send OTP"}
          </button>
        </>
      )}

      {step === "otp" && (
        <>
          <p className="text-sm text-gray-600 mb-4">
            Enter the 6-digit code sent to <b>{email}</b>.
          </p>
          <input
            type="text"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="border border-black w-full px-3 py-2 mb-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
          <button
            onClick={handleVerifyOtp}
            disabled={isSubmitting}
            className="w-full bg-[#2f9ae0] text-white py-2 rounded-[30px] hover:opacity-90 transition disabled:opacity-50"
          >
            {isSubmitting ? "Verifying..." : "Verify OTP"}
          </button>

          <button
            onClick={handleRequestOtp}
            className="block text-center w-full mt-3 text-sm text-blue-600 hover:underline"
          >
            Resend OTP
          </button>
        </>
      )}

      {step === "reset" && (
        <>
          <p className="text-sm text-gray-600 mb-4">Enter your new password.</p>
          <input
            type="password"
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="border border-black w-full px-3 py-2 mb-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={newPasswordConfirm}
            onChange={(e) => setNewPasswordConfirm(e.target.value)}
            className="border border-black w-full px-3 py-2 mb-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
          <button
            onClick={handleResetPassword}
            disabled={isSubmitting}
            className="w-full bg-[#2f9ae0] text-white py-2 rounded-[30px] hover:opacity-90 transition disabled:opacity-50"
          >
            {isSubmitting ? "Saving..." : "Reset Password"}
          </button>
        </>
      )}

      <hr className="my-6" />
      <div className="text-center">
        <a
          href="/account"
          className="text-sm text-blue-600 hover:underline"
        >
          Back to login
        </a>
      </div>
    </div>
  );
}
