import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../store";
import { setUser, clearUser } from "../userSlice";
import toast from "react-hot-toast";

interface Address {
  id: number;
  user_id: number;
  city: string;
  location_detail: string;
  phone_number: string;
  recipient_name: string;
  is_default_address: boolean;
  country: string;
  province: string;
}

const API_URL = "http://localhost:3000/api/v1/addresses";
const REFRESH_URL = "http://localhost:3000/api/v1/auth/refresh";

export default function AddressCardList() {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user.currentUser);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ✅ New state for delete confirmation modal
  const [deleteAddressId, setDeleteAddressId] = useState<number | null>(null);

  const sortedAddresses = useMemo(
    () =>
      [...addresses].sort(
        (a, b) =>
          (b.is_default_address ? 1 : 0) - (a.is_default_address ? 1 : 0)
      ),
    [addresses]
  );

  // ✅ Refresh token logic
  const refreshAccessToken = async (): Promise<string | null> => {
    try {
      const res = await fetch(REFRESH_URL, { method: "POST", credentials: "include" });
      if (!res.ok) throw new Error("Unable to refresh token");
      const data = await res.json();
      if (data?.token && user) {
        const updatedUser = { ...user, token: data.token };
        dispatch(setUser(updatedUser));
        return data.token;
      }
      throw new Error("Invalid refresh response");
    } catch (err: any) {
      toast.error("Session expired. Please log in again.");
      dispatch(clearUser());
      return null;
    }
  };

  // ✅ Fetch addresses
  const fetchAddresses = async (token: string) => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(API_URL, {
        method: "GET",
        headers: { "Content-Type": "application/json", Authorization: token },
        credentials: "include",
      });
      if (res.status === 401) {
        const newToken = await refreshAccessToken();
        if (!newToken) return;
        return await fetchAddresses(newToken);
      }
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Failed to load addresses");
      }
      const data = await res.json();
      setAddresses(data.data || []);
    } catch (err: any) {
      setError(err.message);
      toast.error(err.message || "Failed to fetch addresses");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Update address
  const handleUpdate = async (address: Address) => {
    if (!user?.token) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/${address.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: user.token },
        body: JSON.stringify(address),
      });
      if (res.status === 401) {
        const newToken = await refreshAccessToken();
        if (!newToken) return;
        return await handleUpdate(address);
      }
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Failed to update address");
      }
      toast.success("Address updated successfully!");
      setEditingAddress(null);
      await fetchAddresses(user.token);
    } catch (err: any) {
      toast.error(err.message || "Update failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ✅ Delete address
  const handleDelete = async (addressId: number) => {
    if (!user?.token) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/${addressId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json", Authorization: user.token },
      });
      if (res.status === 401) {
        const newToken = await refreshAccessToken();
        if (!newToken) return;
        return await handleDelete(addressId);
      }
      if (!res.ok || res) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Failed to delete address");
      }
      toast.success("Address deleted successfully!");
      await fetchAddresses(user.token);
    } catch (err: any) {
      toast.error(err.message || "Delete failed");
    } finally {
      setIsSubmitting(false);
      setDeleteAddressId(null); // close modal
    }
  };

  useEffect(() => {
    if (user?.token) fetchAddresses(user.token);
    else {
      setLoading(false);
      setError("You must log in to view your addresses");
    }
  }, [user?.token]);

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-gray-300 border-t-[#2f9ae0] rounded-full animate-spin"></div>
      </div>
    );

  if (error)
    return <div className="text-center text-red-500 py-10 text-sm">{error}</div>;

  if (sortedAddresses.length === 0)
    return <div className="text-center text-gray-500 py-10">No addresses found. Add one to continue.</div>;

  return (
    <div className="max-w-2xl mx-auto bg-white/90 p-6 transition-all duration-300">
      {sortedAddresses.map((address) => (
        <div key={address.id} className="py-4 border-b">
          {address.is_default_address && (
            <span className="inline-block text-xs bg-gray-200 text-gray-700 rounded-full px-2 py-1 mb-2">Default</span>
          )}

          <div className="text-sm text-gray-800">
            <p className="font-medium">{address.recipient_name}</p>
            <p>{address.location_detail}, {address.city}</p>
            <p>{address.province}</p>
            <p>{address.country}</p>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <button
              onClick={() => setEditingAddress(address)}
              className="border border-blue-400 text-blue-600 rounded-full px-4 py-1 text-sm hover:bg-blue-50"
            >
              Edit
            </button>
            <button
              onClick={() => setDeleteAddressId(address.id)}
              className="border border-red-400 text-red-500 rounded-full px-4 py-1 text-sm hover:bg-red-50"
            >
              Delete
            </button>
          </div>

          {/* ✅ Inline edit form */}
          {editingAddress?.id === address.id && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleUpdate(editingAddress);
              }}
              className="mt-4 p-3 bg-gray-50 rounded-lg border"
            >
              <div className="grid grid-cols-2 gap-3">
                <input
                  value={editingAddress.recipient_name}
                  onChange={(e) => setEditingAddress({ ...editingAddress, recipient_name: e.target.value })}
                  placeholder="Recipient name"
                  className="border p-2 rounded text-sm"
                />
                <input
                  value={editingAddress.phone_number}
                  onChange={(e) => setEditingAddress({ ...editingAddress, phone_number: e.target.value })}
                  placeholder="Phone number"
                  className="border p-2 rounded text-sm"
                />
                <input
                  value={editingAddress.city}
                  onChange={(e) => setEditingAddress({ ...editingAddress, city: e.target.value })}
                  placeholder="City"
                  className="border p-2 rounded text-sm"
                />
                <input
                  value={editingAddress.province}
                  onChange={(e) => setEditingAddress({ ...editingAddress, province: e.target.value })}
                  placeholder="Province"
                  className="border p-2 rounded text-sm"
                />
                <input
                  value={editingAddress.country}
                  onChange={(e) => setEditingAddress({ ...editingAddress, country: e.target.value })}
                  placeholder="Country"
                  className="border p-2 rounded text-sm"
                />
                <input
                  value={editingAddress.location_detail}
                  onChange={(e) => setEditingAddress({ ...editingAddress, location_detail: e.target.value })}
                  placeholder="Location detail"
                  className="border p-2 rounded text-sm"
                />
              </div>

              <div className="flex items-center mt-3">
                <input
                  type="checkbox"
                  id={`default-${address.id}`}
                  checked={editingAddress.is_default_address}
                  onChange={(e) => setEditingAddress({ ...editingAddress, is_default_address: e.target.checked })}
                  className="mr-2"
                />
                <label htmlFor={`default-${address.id}`} className="text-sm text-gray-700">
                  Set as default address
                </label>
              </div>

              <div className="mt-3 flex gap-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-blue-500 text-white rounded-full px-4 py-1 text-sm hover:bg-blue-600 disabled:opacity-50"
                >
                  {isSubmitting ? "Saving..." : "Save"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingAddress(null)}
                  className="border border-gray-300 text-gray-600 rounded-full px-4 py-1 text-sm hover:bg-gray-100"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      ))}

      {/* ✅ Delete Confirmation Modal */}
      {deleteAddressId !== null && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 text-center shadow-lg">
            <h3 className="text-lg font-semibold mb-4">Confirm Deletion</h3>
            <p className="text-sm text-gray-700 mb-6">
              Are you sure you want to delete this address? This action cannot be undone.
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={async () => {
                  if (deleteAddressId !== null) {
                    await handleDelete(deleteAddressId);
                  }
                }}
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
              >
                Delete
              </button>
              <button
                onClick={() => setDeleteAddressId(null)}
                className="border border-gray-300 px-4 py-2 rounded hover:bg-gray-100"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
