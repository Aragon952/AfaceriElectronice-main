import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { setToken, setUser } from "../store/slices/userSlice";

export default function Navbar() {
  const token = useSelector((state) => state.user.token);
  const user = useSelector((state) => state.user.user);
  const cartItems = useSelector((state) => state.cart.items || []); // cart
  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0); // total bucăți

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(setToken(null));
    dispatch(setUser(null));
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="mx-auto max-w-7xl px-4 py-3 flex justify-between items-center">
        {/* LEFT - Logo */}
        <Link to="/" className="text-xl font-bold text-indigo-600">
          StoreApp
        </Link>

        {/* CENTER - Links */}
        <div className="hidden sm:flex space-x-6 text-gray-600 font-medium">
          <Link to="/" className="hover:text-indigo-600">
            Home
          </Link>
          <Link to="/products" className="hover:text-indigo-600">
            Products
          </Link>

          {/* Seller */}
          {user?.role === "seller" && (
            <>
              <Link to="/products/create" className="hover:text-indigo-600">
                + Add Product
              </Link>
              <Link to="/seller/orders" className="hover:text-indigo-600">
                My Orders (seller)
              </Link>
            </>
          )}

          {/* Admin */}
          {user?.role === "admin" && (
            <Link to="/seller/orders" className="hover:text-indigo-600">
              All Order Items
            </Link>
          )}

          {/* Customer */}
          {user?.role === "customer" && (
            <>
              <Link to="/orders" className="hover:text-indigo-600">
                My Orders
              </Link>
              <Link to="/cart" className="hover:text-indigo-600">
                Cart ({cartCount})
              </Link>
            </>
          )}
        </div>

        {/* RIGHT - Auth buttons */}
        <div className="flex items-center space-x-4">
          {!token ? (
            <>
              <Link
                to="/login"
                className="px-4 py-1.5 border rounded-md text-gray-700 hover:bg-gray-100"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-1.5 bg-indigo-600 text-white rounded-md hover:bg-indigo-500"
              >
                Register
              </Link>
            </>
          ) : (
            <>
              <span className="text-gray-600 font-medium">
                Hi, {user?.name || "User"}
              </span>

              {/* 🔹 Link către pagina de profil */}
              <Link
                to="/profile"
                className="px-3 py-1.5 border rounded-md text-gray-700 hover:bg-gray-100 text-sm"
              >
                My profile
              </Link>

              <button
                onClick={handleLogout}
                className="px-4 py-1.5 bg-red-500 text-white rounded-md hover:bg-red-600"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
