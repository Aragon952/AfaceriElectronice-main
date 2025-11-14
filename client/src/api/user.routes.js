import axiosNoAuth from "../axios/axiosNoAuth";
import axiosAuth from "../axios/axiosAuth";

// register
export const registerUser = async (userData) => {
  try {
    const response = await axiosNoAuth.post('/users', userData);
    return response.data;
  } catch (error) {
    console.error("Error registering user:", error);
    return error.response?.data;
  }
};

// update profil user curent
export const updateUser = async (id, data) => {
  try {
    const response = await axiosAuth.put(`/users/${id}`, data);
    return response.data;
  } catch (error) {
    console.error("Error updating user:", error);
    return error.response?.data;
  }
};
