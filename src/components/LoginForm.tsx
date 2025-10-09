import { useEffect, useState, type KeyboardEvent } from "react";
import { useDispatch } from "react-redux";
import { setUser } from "../userSlice";
import type { AppDispatch } from "../store";

export default function LoginForm() {
  const dispatch = useDispatch<AppDispatch>();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const LINE_CHANNEL_ID = "2008247162";
  const REDIRECT_URI = "http://localhost:5173/line/callback";
  const STATE = "login";

  const lineUrl = `https://access.line.me/oauth2/v2.1/authorize?response_type=code&client_id=${LINE_CHANNEL_ID}&redirect_uri=${encodeURIComponent(
    REDIRECT_URI
  )}&state=${STATE}&scope=profile%20openid%20email`;

  const handleLogin = async () => {
    setError("");
    if (!email || !password) {
      setError("Email and password are required");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("http://localhost:3000/api/v1/users/sign_in", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user: {
            email,
            password,
            remember_me: false,
          },
        }),
        credentials: "include",
      });

      const token = res.headers.get("Authorization");
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      if (data.user && token) {
        dispatch(
          setUser({
            ...data.user,
            token,
          })
        );
        window.location.href = "/account";
      } else {
        throw new Error("Missing user or token in response");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(()=>{
    window.addEventListener("keydown", (event) => {
      if (event.key === "Enter") { 
        handleLogin()
      }
    })
  })
  return (
    <div className="bg-white border border-gray-200 shadow-lg rounded-lg w-[420px] p-8">
      <h2 className="text-[28px] spacing-[1px] text-[#292929] text-center mb-6">
        Login
      </h2>

      {/* LINE LOGIN BUTTON */}
      <a href={lineUrl} className="flex justify-center mb-[24px]">
        <svg
          width="280"
          height="44"
          viewBox="0 0 280 44"
          fill="white"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="280" height="44" rx="8" fill="#06C755"></rect>
          <text
            x="140"
            y="28"
            textAnchor="middle"
            fill="white"
            fontSize="16"
            fontWeight="bold"
          >
            Log in with LINE
          </text>
        </svg>
      </a>

      {/* EMAIL + PASSWORD FIELDS */}
      <div className="flex flex-col gap-3 mb-3">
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
      </div>

      {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

      <a href="/account/recover" className="text-[14px] text-[#292929D9] underline mb-6 block">
        Forgot your password?
      </a>

      <div className="w-full flex justify-center mb-6">
        <button
          onClick={handleLogin}
          disabled={isSubmitting}
          className="bg-[#2f9ae0] text-white py-2 rounded-[30px] px-[35px] hover:opacity-90 transition disabled:opacity-50"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </div>

      <hr />

      <div className="text-center mt-6">
        <button onClick={()=>{window.location.href = "/account/register"}} className="border border-blue-400 text-blue-600 px-5 py-2 rounded-full hover:bg-blue-50">
          Create account
        </button>
      </div>
    </div>
  );
}
