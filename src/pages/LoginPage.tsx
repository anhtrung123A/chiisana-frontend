import LoginForm from "../components/LoginForm";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#fffaf0]">
      <main className="flex-1 flex items-center justify-center py-10">
        <LoginForm />
      </main>
    </div>
  );
}
