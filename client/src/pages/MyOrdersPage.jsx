import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { fetchMyOrders } from "../api/order.routes";
import LoadingSpinner from "../components/LoadingSpinner";

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const user = useSelector((state) => state.user.user);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const response = await fetchMyOrders();

      if (response?.success && Array.isArray(response.data)) {
        setOrders(response.data);
        setError(null);
      } else {
        setError(response?.message || "Failed to load orders");
      }
      setLoading(false);
    };

    load();
  }, []);

  if (loading) return <LoadingSpinner />;

  if (error) {
    return (
      <div className="bg-white min-h-screen flex items-center justify-center">
        <p className="text-red-500 font-semibold">{error}</p>
      </div>
    );
  }

  if (!orders.length) {
    return (
      <div className="bg-white min-h-screen flex items-center justify-center">
        <p className="text-gray-600 font-medium">
          You don't have any orders yet.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          My orders
        </h1>
        <p className="text-sm text-gray-600 mb-4">
          Customer: <span className="font-semibold">{user?.name}</span> (
          {user?.email})
        </p>

        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm"
            >
              <div className="flex justify-between items-center mb-3">
                <div>
                  <div className="font-semibold text-gray-900">
                    Order #{order.id}
                  </div>
                  <div className="text-xs text-gray-500">
                    Status: {order.status} – Total: {order.total} lei
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-3 space-y-2">
                {(order.OrderItems || order.Orderitems || []).map((item) => {
                  const product = item.Product || item.product;
                  return (
                    <div
                      key={item.id}
                      className="flex justify-between items-center text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            product?.image ||
                            "https://via.placeholder.com/60?text=Product"
                          }
                          alt={product?.name}
                          className="h-10 w-10 rounded object-cover border"
                        />
                        <div>
                          <div className="font-medium text-gray-900">
                            {product?.name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {item.quantity} x {item.unitPrice} lei
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="font-semibold text-gray-900">
                          {(item.quantity * item.unitPrice).toFixed(2)} lei
                        </div>
                        <div className="text-xs text-gray-500">
                          Line status: {item.lineStatus}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
