import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "../store";
import { clearUser } from "../userSlice";
import toast from "react-hot-toast";
import { useState } from "react";

export default function Account() {
  const user = useSelector((state: RootState) => state.user.currentUser);
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    if (!user?.token) return;
    setLoading(true);
    toast.loading("Logging out...");

    try {
      const response = await fetch("http://localhost:3000/api/v1/users/sign_out", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `${user.token}`,
        },
        credentials: "include",
      });

      toast.dismiss();

      if (response.ok) {
        dispatch(clearUser());
        toast.success("Logged out successfully");
        setTimeout(() => (window.location.href = "/"), 1000);
      } else {
        const error = await response.json();
        console.error("Logout failed:", error);
        toast.error("Logout failed. Please try again.");
      }
    } catch (err) {
      console.error("Error during logout:", err);
      toast.dismiss();
      toast.error("Network error. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  // 🌀 Spinner while loading user info
  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-gray-300 border-t-[#2f9ae0] rounded-full animate-spin"></div>
          <p className="text-gray-600 text-sm font-medium">
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center bg-[url('/pattern-dot.png')] bg-repeat">
      <div className="w-full max-w-2xl mt-12">
        <h1 className="text-center text-2xl font-semibold mb-4">Account</h1>

        <p
          onClick={loading ? undefined : handleLogout}
          className={`text-center text-sm text-[#292929] underline cursor-pointer mb-6 ${
            loading ? "opacity-50 pointer-events-none" : ""
          }`}
        >
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              Logging out...
            </span>
          ) : (
            "Log out"
          )}
        </p>

        <div className="p-6 bg-white/90 border-[#eaeaea] border rounded-xl">
          {/* LINE ID linkage */}
          <section className="mb-6">
            <h2 className="font-semibold text-gray-800 mb-2">
              LINE ID linkage
            </h2>
            <hr className="my-2 h-[2px] bg-[#292929]" />

            {user.line_user_id ? (
              <div className="text-sm text-gray-700 mt-3">
                <p className="text-[14px]">
                  Linked LINE ID:&nbsp;
                  <span className="font-mono bg-gray-100 px-2 py-1 rounded">
                    {user.line_user_id}
                  </span>
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  You have already linked your LINE account.
                </p>
              </div>
            ) : (
              <>
                <p className="text-sm text-gray-600 mb-3">
                  Once you work together with the membership information and the
                  LINE ID, you can log in smoothly without entering the ID and
                  password next time.
                </p>
                <button className="bg-[#2f9ae0] hover:bg-blue-700 text-white rounded-full px-5 py-2 text-sm">
                  Cooperate with LINE ID
                </button>
              </>
            )}
          </section>

          {/* Member registration info */}
          <section className="mb-6">
            <h2 className="font-semibold text-gray-800 mb-3">
              Member registration information
            </h2>
            <hr className="my-2 h-[2px] bg-[#292929]" />
            <div className="space-y-4">
              <div>
                <span className="text-xs bg-gray-100 rounded-full px-2 py-1 mr-2">
                  Name
                </span>
                <div className="text-[14px] text-[#292929] mt-2">
                  {user.full_name}
                </div>
              </div>

              <div>
                <span className="text-xs bg-gray-100 rounded-full px-2 py-1 mr-2">
                  Email address
                </span>
                <div className="text-[14px] text-[#292929] mt-2">
                  {user.email}
                </div>
              </div>
            </div>

            <p className="text-xs text-gray-500 mt-2">
              If you wish to change your registered name or e-mail address,
              please{" "}
              <a href="#" className="text-blue-600 underline">
                contact us
              </a>
              .
            </p>
          </section>

          {/* Default delivery destination */}
          <section className="mb-6">
            <h2 className="font-semibold text-gray-800 mb-3">
              Default delivery destination
            </h2>
            <hr className="my-2 h-[1.5px] bg-[#292929]" />
            <p className="text-gray-800 text-sm mb-2">愛知県</p>
            <p className="text-gray-800 text-sm mb-3">{user.full_name}</p>
            <button onClick={()=>{window.location.href = "/account/address"}} className="bg-[#2f9ae0] hover:bg-blue-700 text-white rounded-full px-5 py-2 text-sm">
              Fix and add address
            </button>
          </section>

          {/* Order history */}
          <section>
            <h2 className="font-semibold text-gray-800 mb-3">Order history</h2>
            <hr className="mb-2 h-[2px] bg-[#292929]" />
            <p className="text-sm text-gray-600">
              You haven’t placed any orders yet.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
