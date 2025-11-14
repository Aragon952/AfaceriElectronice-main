import axiosAuth from "../axios/axiosAuth";

// ia toate produsele comandate ale seller-ului curent
export const fetchMyOrderItems = async () => {
  try {
    const response = await axiosAuth.get("/order-items/my");
    return response.data; // { success, message, data: [...] }
  } catch (error) {
    console.error("Error fetching seller order items:", error);
    return error.response?.data;
  }
};

// schimbă statusul unei linii din comandă
export const updateOrderItemStatus = async (id, lineStatus) => {
  try {
    const response = await axiosAuth.patch(`/order-items/${id}/status`, {
      lineStatus,
    });
    return response.data; // { success, message, data: item }
  } catch (error) {
    console.error("Error updating order item status:", error);
    return error.response?.data;
  }
};
