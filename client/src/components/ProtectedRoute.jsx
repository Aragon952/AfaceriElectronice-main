import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";
import LoadingSpinner from "./LoadingSpinner";

export function ProtectedLayout() {
  const { token, checkTokenLoading } = useSelector((state) => state.user);

  // dacă încă verificăm token-ul, nu redirecționăm nicăieri
  if (checkTokenLoading) {
    return <LoadingSpinner />;
  }

  // dacă nu avem token => trimitem la login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // dacă avem token => randăm ruta protejată
  return <Outlet />;
}

export function AuthLayout() {
  const { token, checkTokenLoading } = useSelector((state) => state.user);

  // dacă încă verificăm token-ul, așteptăm
  if (checkTokenLoading) {
    return <LoadingSpinner />;
  }

  // dacă e logat deja, nu are sens să vadă login/register
  if (token) {
    return <Navigate to="/" replace />;
  }

  // dacă NU e logat, randăm form-urile de login/register
  return <Outlet />;
}
