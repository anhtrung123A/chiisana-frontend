import RegisterForm from "../components/RegisterForm";

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#fffaf0]">
      <main className="flex-1 flex items-center justify-center py-10">
        <RegisterForm />
      </main>
    </div>
  );
}
