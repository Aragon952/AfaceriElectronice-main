// src/hooks/useCheckToken.js
import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import {
  setToken,
  setUser,
  setCheckTokenLoading,
} from "../store/slices/userSlice";
import { checkToken } from "../api/auth.routes";

export default function useCheckToken() {
  const dispatch = useDispatch();
  const hasRunRef = useRef(false); // 👈 protecție StrictMode

  useEffect(() => {
    // dacă efectul a mai rulat o dată, ieșim
    if (hasRunRef.current) return;
    hasRunRef.current = true;

    const initAuth = async () => {
      dispatch(setCheckTokenLoading(true));

      const storedToken = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");

      // dacă nu avem token, nu verificăm nimic la backend
      if (!storedToken) {
        dispatch(setToken(null));
        dispatch(setUser(null));
        dispatch(setCheckTokenLoading(false));
        return;
      }

      const response = await checkToken(storedToken);

      if (response?.success) {
        // token OK
        dispatch(setToken(storedToken));
        if (storedUser) {
          dispatch(setUser(JSON.parse(storedUser)));
        }
      } else {
        // token invalid / expirat -> curățăm tot
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        dispatch(setToken(null));
        dispatch(setUser(null));
      }

      dispatch(setCheckTokenLoading(false));
    };

    initAuth();
  }, [dispatch]);
}
