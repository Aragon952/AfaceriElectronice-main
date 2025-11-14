import axiosNoAuth from "../axios/axiosNoAuth";

export const loginUser = async (credentials) => {
  try {
    const response = await axiosNoAuth.post("/auth/login", credentials);
    return response.data;
  } catch (error) {
    console.error("Error logging in user:", error);
    return error.response?.data;
  }
};

export const checkToken = async (token) => {
  try {
    const response = await axiosNoAuth.post("/auth/check", { token }); // trimitem token în body
    return response.data;
  } catch (error) {
    console.error(
      "Token validation failed:",
      error.response?.data || error.message
    );
    // nu aruncăm eroare, întoarcem un răspuns fals
    return error.response?.data || { success: false, message: "Token invalid" };
  }
};
