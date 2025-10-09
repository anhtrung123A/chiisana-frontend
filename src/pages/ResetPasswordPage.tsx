import toast from "react-hot-toast";
import ResetPasswordForm from "../components/ResetPasswordForm";

export default function ResetPasswordPage() {
  // Show toast message if "message" query param exists
  const params = new URLSearchParams(window.location.search);
  const message = params.get("message");
  if (message) {
    toast.success(message);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#fffaf0]">
      <main className="flex-1 flex items-center justify-center py-10">
        <ResetPasswordForm />
      </main>
    </div>
  );
}
