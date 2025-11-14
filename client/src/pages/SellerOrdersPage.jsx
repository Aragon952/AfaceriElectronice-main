import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import { fetchMyOrderItems, updateOrderItemStatus } from "../api/orderItem.routes";
import LoadingSpinner from "../components/LoadingSpinner";

const STATUS_OPTIONS = [
  "pending",
  "accepted",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
];

export default function SellerOrdersPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState(null);

  const user = useSelector((state) => state.user.user);

  useEffect(() => {
    const loadItems = async () => {
      setLoading(true);
      const response = await fetchMyOrderItems();

      if (response?.success && Array.isArray(response.data)) {
        setItems(response.data);
        setError(null);
      } else {
        setError(response?.message || "Failed to load order items");
      }
      setLoading(false);
    };

    loadItems();
  }, []);

  const handleStatusChange = async (itemId, newStatus) => {
    setUpdatingId(itemId);
    const response = await updateOrderItemStatus(itemId, newStatus);

    if (response?.success) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === itemId ? { ...item, lineStatus: newStatus } : item
        )
      );
      toast.success("Status updated");
    } else {
      toast.error(response?.message || "Failed to update status");
    }

    setUpdatingId(null);
  };

  if (loading) return <LoadingSpinner />;

  if (error) {
    return (
      <div className="bg-white min-h-screen flex items-center justify-center">
        <p className="text-red-500 font-semibold">{error}</p>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="bg-white min-h-screen flex items-center justify-center">
        <p className="text-gray-600 font-medium">
          No ordered products for your account yet.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          My ordered products
        </h1>
        <p className="text-sm text-gray-600 mb-4">
          Seller: <span className="font-semibold">{user?.name}</span> ({user?.email})
        </p>

        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200 bg-white">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                  Product
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                  Customer
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                  Order
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">
                  Qty
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">
                  Line total
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((item) => {
                const product = item.Product || item.product;
                const order = item.Order || item.order;
                const customer = order?.customer;

                return (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            product?.image ||
                            "https://via.placeholder.com/80?text=Product"
                          }
                          alt={product?.name}
                          className="h-10 w-10 rounded object-cover border border-gray-200"
                        />
                          <div>
                            <div className="font-medium">{product?.name}</div>
                            <div className="text-xs text-gray-500">
                              #{product?.id}
                            </div>
                          </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {customer ? (
                        <>
                          <div className="font-medium">{customer.name}</div>
                          <div className="text-xs text-gray-500">
                            {customer.email}
                          </div>
                        </>
                      ) : (
                        <span className="text-gray-400 text-xs">
                          Unknown customer
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {order ? (
                        <>
                          <div className="font-medium">Order #{order.id}</div>
                            <p className="text-sm text-gray-500">
                            {order.status}
                            </p>
                        </>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="px-4 py-3 text-center text-sm text-gray-700">
                      {item.quantity}
                    </td>
                    <td className="px-4 py-3 text-right text-sm text-gray-700">
                      {(item.quantity * item.unitPrice).toFixed(2)} lei
                    </td>
                    <td className="px-4 py-3 text-center text-sm text-gray-700">
                      <select
                        value={item.lineStatus}
                        disabled={updatingId === item.id}
                        onChange={(e) =>
                          handleStatusChange(item.id, e.target.value)
                        }
                        className="rounded-md border border-gray-300 bg-white px-2 py-1 text-sm focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600 disabled:opacity-60"
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
