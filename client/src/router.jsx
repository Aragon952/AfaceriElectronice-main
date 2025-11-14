import { createBrowserRouter } from "react-router-dom";
import App from "./App";
import HomePage from "./pages/HomePage";
import ProductsPage from "./pages/ProductsPage";
import Register from "./pages/Register";
import Login from "./pages/Login";
import CreateProductPage from "./pages/CreateProductPage";
import EditProductPage from "./pages/EditProductPage";
import { ProtectedLayout, AuthLayout } from "./components/ProtectedRoute";
import { AdminRoute } from "./components/AdminRoute";
import SellerOrdersPage from "./pages/SellerOrdersPage";
import CartPage from "./pages/CartPage";          // 👈 IMPORT
import MyOrdersPage from "./pages/MyOrdersPage";  // 👈 IMPORT
import ProfilePage from "./pages/ProfilePage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "products",
        element: <ProductsPage />,
      },

      // 🔒 Rute protejate - user logat (customer / seller / admin)
      {
        element: <ProtectedLayout />,
        children: [
          // produse (seller/admin)
          {
            path: "products/create",
            element: <CreateProductPage />,
          },
          {
            path: "products/edit/:id",
            element: <EditProductPage />,
          },

          // client
          { path: "cart", element: <CartPage /> },
          { path: "orders", element: <MyOrdersPage /> },

          // seller
          { path: "seller/orders", element: <SellerOrdersPage /> },
          { path: "profile", element: <ProfilePage /> },
        ],
      },

      // 👑 Rute doar pentru admin (deocamdată goale)
      {
        element: <AdminRoute />,
        children: [
          // ex: { path: "admin/users", element: <UsersAdminPage /> }
        ],
      },

      // 🔑 Auth - doar dacă NU ești logat
      {
        element: <AuthLayout />,
        children: [
          {
            path: "register",
            element: <Register />,
          },
          {
            path: "login",
            element: <Login />,
          },
        ],
      },
    ],
  },
]);
