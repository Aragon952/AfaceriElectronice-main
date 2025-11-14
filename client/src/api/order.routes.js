import axiosAuth from "../axios/axiosAuth";

export const checkoutOrder = async (items) => {
  // items: [{ productId, quantity }]
  try {
    const response = await axiosAuth.post("/orders/checkout", { items });
    return response.data;
  } catch (error) {
    console.error("Error creating order:", error);
    return error.response?.data;
  }
};

export const fetchMyOrders = async () => {
  try {
    const response = await axiosAuth.get("/orders/my");
    return response.data;
  } catch (error) {
    console.error("Error fetching orders:", error);
    return error.response?.data;
  }
};
