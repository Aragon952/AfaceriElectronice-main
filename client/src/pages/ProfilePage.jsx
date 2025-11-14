import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "sonner";
import { updateUser } from "../api/user.routes";
import { setUser } from "../store/slices/userSlice";

export default function ProfilePage() {
  const user = useSelector((state) => state.user.user);
  const dispatch = useDispatch();

  // protecție – dacă nu e user în store, nu ar trebui să ajungă aici
  if (!user) {
    return (
      <div className="bg-white min-h-screen flex items-center justify-center">
        <p className="text-gray-600">You must be logged in to view this page.</p>
      </div>
    );
  }

  const [formData, setFormData] = useState({
    name: user.name || "",
    email: user.email || "",
    password: "", // lăsăm gol – dacă îl completează, schimbă parola
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    const payload = {
      name: formData.name,
      email: formData.email,
    };

    // trimitem password doar dacă userul a completat ceva
    if (formData.password.trim() !== "") {
      payload.password = formData.password;
    }

    const response = await updateUser(user.id, payload);
    setLoading(false);

    if (response?.success) {
      // actualizăm userul în Redux și localStorage
      dispatch(setUser(response.data));
      toast.success("Profile updated successfully");

      // golim câmpul de parolă
      setFormData((prev) => ({ ...prev, password: "" }));
    } else {
      toast.error(response?.message || "Failed to update profile");
    }
  };

  return (
    <div className="bg-white min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          My Profile
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700"
            >
              Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              value={formData.name}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700"
            >
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700"
            >
              New password (optional)
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              placeholder="Leave empty to keep current password"
            />
          </div>

          <div className="flex justify-between items-center text-sm text-gray-500">
            <span>Role: <strong>{user.role}</strong></span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Saving..." : "Save changes"}
          </button>
        </form>
      </div>
    </div>
  );
}
