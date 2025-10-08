import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { setUser } from "../userSlice";
import type { AppDispatch } from "../store";

const API_URL = "http://localhost:3000/api/v1/auth/line";

export default function LineCallback() {
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("Connecting to LINE...");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");

    if (!code) {
      setLoading(false);
      setMessage("Missing LINE authorization code.");
      return;
    }

    (async () => {
      try {
        setMessage("Verifying LINE login...");

        const res = await fetch(API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            code,
            remember_me: true,
          }),
          credentials: "include",
        });

        if (!res.ok) {
          const errorText = await res.text();
          setMessage(`Login failed: ${errorText}`);
          setLoading(false);
          return;
        }

        const data = await res.json();
        const token = res.headers.get("Authorization");

        if (data.user && token) {
          dispatch(setUser({ ...data.user, token }));
          setMessage("Welcome back, " + data.user.full_name + "!");
          setTimeout(() => {
            window.location.href = "/account";
          }, 1500);
        } else {
          setMessage("Unexpected response from server.");
        }
      } catch (err) {
        console.error("LINE login error:", err);
        setMessage("Something went wrong. Please try again later.");
      } finally {
        setLoading(false);
      }
    })();
  }, [dispatch]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      {loading ? (
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-blue-300 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-gray-700 text-sm">{message}</p>
        </div>
      ) : (
        <p className="text-gray-700 text-base">{message}</p>
      )}
    </div>
  );
}
