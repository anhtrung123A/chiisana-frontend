import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "../userSlice";
import type { AppDispatch, RootState } from "../store";
import { useNavigate } from "react-router-dom";
import { Loader2, CheckCircle, XCircle } from "lucide-react";

const API_URL = "http://localhost:3000/api/v1/auth/line";

export default function LineCallback() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.user.currentUser);

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );
  const [message, setMessage] = useState("Processing LINE authorization...");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const state = params.get("state");

    if (!code || !state) {
      setStatus("error");
      setMessage("Missing LINE authorization parameters.");
      return;
    }

    (async () => {
      try {
        setMessage(
          state === "login"
            ? "Logging in with LINE..."
            : "Linking LINE account..."
        );

        const method = state === "login" ? "POST" : "PATCH";

        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };

        // Include token when linking LINE
        if (state === "link" && user?.token) {
          headers["Authorization"] = user.token;
        }

        const res = await fetch(API_URL, {
          method,
          headers,
          body: JSON.stringify({ code, remember_me: true }),
          credentials: "include",
        });

        if (!res.ok) {
          const errorText = await res.text();
          setStatus("error");
          setMessage(`LINE ${state} failed: ${errorText || res.statusText}`);
          return;
        }

        const data = await res.json();

        if (state === "login" && data.user) {
          const token = res.headers.get("Authorization");
          dispatch(setUser({ ...data.user, token: token || "" }));
          setStatus("success");
          setMessage("Login successful! Redirecting...");
          setTimeout(() => navigate("/account"), 1500);
        } else if (state === "link") {
          setStatus("success");
          setMessage("LINE account linked successfully!");
          setTimeout(() => navigate("/account"), 1500);
        } else {
          setStatus("error");
          setMessage("Unexpected response from server.");
        }
      } catch (err) {
        console.error(err);
        setStatus("error");
        setMessage("Something went wrong during LINE authentication.");
      }
    })();
  }, [dispatch, navigate, user?.token]);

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
