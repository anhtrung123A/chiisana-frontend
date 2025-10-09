import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { setUser } from "../userSlice";
import type { AppDispatch } from "../store";
import { useNavigate } from "react-router-dom";
import { Loader2, CheckCircle, XCircle } from "lucide-react";

const API_URL = "http://localhost:3000/api/v1/auth/line";

export default function LineCallback() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Logging in with LINE...");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");

    if (!code) {
      setStatus("error");
      setMessage("Missing LINE authorization code.");
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, remember_me: true }),
          credentials: "include",
        });

        if (!res.ok) {
          setStatus("error");
          setMessage(`Login failed: ${res.statusText}`);
          return;
        }

        const data = await res.json();
        if (data.user) {
          const token = res.headers.get("Authorization");
          dispatch(setUser({ ...data.user, token: token || "" }));
          setStatus("success");
          setMessage("Login successful! Redirecting...");
          setTimeout(() => navigate("/account"), 1500);
        } else {
          setStatus("error");
          setMessage("No user found in response.");
        }
      } catch (err) {
        console.error(err);
        setStatus("error");
        setMessage("Something went wrong during login.");
      } finally {
        setLoading(false);
      }
    })();
  }, [dispatch, navigate]);

  return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-3">
      {status === "loading" && (
        <>
          <Loader2 className="w-10 h-10 text-yellow-500 animate-spin" />
          <p className="text-gray-700 font-medium">{message}</p>
        </>
      )}

      {status === "success" && (
        <>
          <CheckCircle className="w-10 h-10 text-green-500" />
          <p className="text-green-600 font-medium">{message}</p>
        </>
      )}

      {status === "error" && (
        <>
          <XCircle className="w-10 h-10 text-red-500" />
          <p className="text-red-600 font-medium">{message}</p>
        </>
      )}
    </div>
  );
}
