import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "../store";
import { setUser, clearUser } from "../userSlice";
import toast from "react-hot-toast";
import { useState } from "react";
import AddressCardList from "../components/AddressCardList";

const API_URL = "http://localhost:3000/api/v1/addresses";
const REFRESH_URL = "http://localhost:3000/api/v1/auth/refresh";

export default function AccountAddress() {
  const user = useSelector((state: RootState) => state.user.currentUser);
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    country: "",
    province: "",
    city: "",
    recipient_name: "",
    phone_number: "",
    location_detail: "",
  });
  const [reloadFlag, setReloadFlag] = useState(0); // ✅ trigger re-fetch

  const handleReturn = async () => {
    window.location.href = "/account";
  };

  // ✅ helper to refresh token if expired
  const refreshAccessToken = async () => {
    try {
      const res = await fetch(REFRESH_URL, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Unable to refresh token");

      const data = await res.json();
      if (data?.token && user) {
        const updatedUser = { ...user, token: data.token };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        dispatch(setUser(updatedUser));
        return data.token;
      }

      throw new Error("Invalid refresh response");
    } catch (err) {
      toast.error("Session expired. Please log in again.");
      dispatch(clearUser());
      return null;
    }
  };

  // ✅ Add new address (with refresh logic)
  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.token) {
      toast.error("Missing token. Please log in again.");
      return;
    }

    setLoading(true);
    try {
      let token = user.token;

      // First attempt
      let res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
        body: JSON.stringify({ address: form }),
        credentials: "include",
      });

      // If unauthorized, refresh and retry
      if (res.status === 401) {
        const newToken = await refreshAccessToken();
        if (!newToken) return;
        token = newToken;

        res = await fetch(API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: token,
          },
          body: JSON.stringify({ address: form }),
          credentials: "include",
        });
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Failed to add address");
      }

      toast.success("Address added successfully!");
      setForm({
        country: "",
        province: "",
        city: "",
        recipient_name: "",
        phone_number: "",
        location_detail: "",
      });
      setShowForm(false);

      // ✅ trigger reload for AddressCardList
      setReloadFlag((prev) => prev + 1);
    } catch (err: any) {
      toast.error(err.message || "Failed to add address");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-gray-300 border-t-[#2f9ae0] rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center bg-[url('/pattern-dot.png')] bg-repeat">
      <div className="w-full max-w-2xl mt-12">
        <h1 className="text-center text-2xl font-semibold mb-4">Addresses</h1>

        <p
          onClick={loading ? undefined : handleReturn}
          className={`text-center text-sm text-[#292929] underline cursor-pointer mb-6 ${
            loading ? "opacity-50 pointer-events-none" : ""
          }`}
        >
          Return to account details
        </p>

        <div className="p-6 bg-white/90 border-[#eaeaea] border rounded-xl">
          <div className="text-[13px] text-[#DD0000]">
            Updating your address on this page will not be reflected in orders
            that have already been purchased.
            <br />
            If you wish to change your shipping address after placing an order,
            please submit a request via{" "}
            <a href="/en/pages/contact-form" className="underline">
              the Contact Us page
            </a>
            .
          </div>

          {/* Add new address button */}
          <div className="w-full flex justify-center">
            <button
              onClick={() => setShowForm((prev) => !prev)}
              className="bg-[#2f9ae0] hover:bg-blue-700 text-white rounded-full px-5 py-3 text-sm mx-auto my-[40px]"
            >
              {showForm ? "Cancel" : "Add a new address"}
            </button>
          </div>

          {/* Add Address Form */}
          {showForm && (
            <form
              onSubmit={handleAddAddress}
              className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Recipient Name"
                  value={form.recipient_name}
                  onChange={(e) =>
                    setForm({ ...form, recipient_name: e.target.value })
                  }
                  className="border rounded-lg px-3 py-2 text-sm w-full"
                  required
                />
                <input
                  type="text"
                  placeholder="Phone Number"
                  value={form.phone_number}
                  onChange={(e) =>
                    setForm({ ...form, phone_number: e.target.value })
                  }
                  className="border rounded-lg px-3 py-2 text-sm w-full"
                  required
                />
                <input
                  type="text"
                  placeholder="Country"
                  value={form.country}
                  onChange={(e) =>
                    setForm({ ...form, country: e.target.value })
                  }
                  className="border rounded-lg px-3 py-2 text-sm w-full"
                  required
                />
                <input
                  type="text"
                  placeholder="Province"
                  value={form.province}
                  onChange={(e) =>
                    setForm({ ...form, province: e.target.value })
                  }
                  className="border rounded-lg px-3 py-2 text-sm w-full"
                  required
                />
                <input
                  type="text"
                  placeholder="City"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="border rounded-lg px-3 py-2 text-sm w-full"
                  required
                />
                <input
                  type="text"
                  placeholder="Location Detail"
                  value={form.location_detail}
                  onChange={(e) =>
                    setForm({ ...form, location_detail: e.target.value })
                  }
                  className="border rounded-lg px-3 py-2 text-sm w-full md:col-span-2"
                  required
                />
              </div>
              <div className="flex justify-center mt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className={`${
                    loading
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-[#2f9ae0] hover:bg-blue-700"
                  } text-white rounded-full px-6 py-2 text-sm`}
                >
                  {loading ? "Saving..." : "Save Address"}
                </button>
              </div>
            </form>
          )}

          <hr />

          {/* ✅ Pass reload flag down to AddressCardList */}
          <AddressCardList key={reloadFlag} />
        </div>
      </div>
    </div>
  );
}
