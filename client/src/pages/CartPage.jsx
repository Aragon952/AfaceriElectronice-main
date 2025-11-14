import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  removeFromCart,
  updateQuantity,
  clearCart,
} from "../store/slices/cartSlice";
import { checkoutOrder } from "../api/order.routes";

export default function CartPage() {
  const items = useSelector((state) => state.cart.items);
  const user = useSelector((state) => state.user.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const handleCheckout = async () => {
    if (!user || user.role !== "customer") {
      toast.error("You must be logged in as a customer to place an order.");
      return navigate("/login");
    }

    if (!items.length) {
      toast.error("Your cart is empty.");
      return;
    }

    const payloadItems = items.map((i) => ({
      productId: i.productId,
      quantity: i.quantity,
    }));

    const response = await checkoutOrder(payloadItems);

    if (response?.success) {
      toast.success("Order placed successfully!");
      dispatch(clearCart());
      navigate("/orders");
    } else {
      toast.error(response?.message || "Failed to place order");
    }
  };

  if (!items.length) {
    return (
      <div className="bg-white min-h-screen flex items-center justify-center">
        <p className="text-gray-600 font-medium">Your cart is empty.</p>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Shopping cart</h1>

        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex items-center justify-between border-b border-gray-200 pb-4"
            >
              <div className="flex items-center gap-4">
                <img
                  src={
                    item.product.image ||
                    "https://via.placeholder.com/80?text=Product"
                  }
                  alt={item.product.name}
                  className="h-16 w-16 rounded object-cover border"
                />
                <div>
                  <div className="font-semibold text-gray-900">
                    {item.product.name}
                  </div>
                  <div className="text-sm text-gray-500">
                    {item.product.price} lei / buc
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) =>
                    dispatch(
                      updateQuantity({
                        productId: item.productId,
                        quantity: Number(e.target.value),
                      })
                    )
                  }
                  className="w-16 rounded border border-gray-300 px-2 py-1 text-center"
                />
                <div className="w-24 text-right font-medium text-gray-900">
                  {(item.product.price * item.quantity).toFixed(2)} lei
                </div>
                <button
                  onClick={() => dispatch(removeFromCart(item.productId))}
                  className="text-sm text-red-600 hover:text-red-800"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-between items-center">
          <div className="text-lg font-semibold text-gray-900">
            Total: {subtotal.toFixed(2)} lei
          </div>
          <button
            onClick={handleCheckout}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Place order
          </button>
        </div>
      </div>
    </div>
  );
}
