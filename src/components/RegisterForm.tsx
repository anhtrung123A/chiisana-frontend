import { useState } from "react";
import { useDispatch } from "react-redux";
import { setUser } from "../userSlice";
import type { AppDispatch } from "../store";
import toast from "react-hot-toast";

export default function RegisterForm() {
  const dispatch = useDispatch<AppDispatch>();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async () => {
    setError("");

    if (!firstName || !lastName || !email || !password || !passwordConfirm) {
      setError("All fields are required");
      return;
    }

    if (password !== passwordConfirm) {
      setError("Passwords do not match");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("http://localhost:3000/api/v1/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          user: {
            email,
            full_name: `${firstName} ${lastName}`,
            password,
            password_confirmation: passwordConfirm,
          },
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.errors[0] || "Registration failed");
      }
      else {
        toast.success("Confirmation mail was send to your email account!")
        setTimeout(() => {
            window.location.href = "/login"
        }, 1500)
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 shadow-lg rounded-lg w-[420px] p-8">
      <h2 className="text-[28px] spacing-[1px] text-[#292929] text-center mb-6">
        Register
      </h2>

      <div className="flex flex-col gap-3 mb-3">
        <input
          type="text"
          placeholder="First Name"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          className="border border-black px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
        />
        <input
          type="text"
          placeholder="Last Name"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          className="border border-black px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border border-black px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border border-black px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
        />
        <input
          type="password"
          placeholder="Confirm Password"
          value={passwordConfirm}
          onChange={(e) => setPasswordConfirm(e.target.value)}
          className="border border-black px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
        />
      </div>

      {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

      <div className="w-full flex justify-center mb-6">
        <button
          onClick={handleRegister}
          disabled={isSubmitting}
          className="bg-green-500 text-white py-2 rounded-[30px] px-[35px] hover:opacity-90 transition disabled:opacity-50"
        >
          {isSubmitting ? "Registering..." : "Register"}
        </button>
      </div>

      <hr />

      <div className="text-center mt-6">
        <button
          onClick={() => (window.location.href = "/login")}
          className="border border-blue-400 text-blue-600 px-5 py-2 rounded-full hover:bg-blue-50"
        >
          Already have an account? Login
        </button>
      </div>
    </div>
  );
}
