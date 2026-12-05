import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import api from "../services/api";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);

  const { user } = useAuth();
  const navigate = useNavigate();

  const normalizeItem = (item) => ({
  cartItemId: item.cartItemId,
  id: item.foodId,
  foodId: item.foodId,
  name: item.foodName,
  price: item.price,
  quantity: item.quantity,
  totalPrice: item.totalPrice,
  imageUrl: item.imageUrl,
  restaurantName: item.restaurantName,
});

  const fetchCart = async () => {
    if (!user?.userId) {
      setCartItems([]);
      return;
    }

    try {
      setCartLoading(true);
      const response = await api.get(`/cart/user/${user.userId}`);
      setCartItems(response.data.map(normalizeItem));
    } catch (error) {
      console.error("Failed to fetch cart:", error);
    } finally {
      setCartLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user?.userId]);

  const addToCart = async (food) => {
    if (!user?.userId) {
      navigate("/login");
      return;
    }

    try {
      await api.post("/cart", {
        userId: user.userId,
        foodId: food.id,
        quantity: 1,
      });
      await fetchCart();
    } catch (error) {
      console.error("Failed to add to cart:", error);
    }
  };

  const increaseQuantity = async (foodId) => {
    const item = cartItems.find((i) => i.id === foodId);
    if (!item) return;

    try {
      await api.put(`/cart/${item.cartItemId}`, {
        quantity: item.quantity + 1,
      });
      await fetchCart();
    } catch (error) {
      console.error("Failed to increase quantity:", error);
    }
  };

  const decreaseQuantity = async (foodId) => {
    const item = cartItems.find((i) => i.id === foodId);
    if (!item) return;

    try {
      if (item.quantity <= 1) {
        await api.delete(`/cart/${item.cartItemId}`);
      } else {
        await api.put(`/cart/${item.cartItemId}`, {
          quantity: item.quantity - 1,
        });
      }
      await fetchCart();
    } catch (error) {
      console.error("Failed to decrease quantity:", error);
    }
  };

  const removeFromCart = async (foodId) => {
    const item = cartItems.find((i) => i.id === foodId);
    if (!item) return;

    try {
      await api.delete(`/cart/${item.cartItemId}`);
      await fetchCart();
    } catch (error) {
      console.error("Failed to remove item:", error);
    }
  };

  const clearCart = async () => {
    if (user?.userId) {
      try {
        await api.delete(`/cart/user/${user.userId}`);
      } catch (error) {
        console.error("Failed to clear cart:", error);
      }
    }
    setCartItems([]);
  };

  const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);
  const totalAmount = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartLoading,
        fetchCart,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
        totalItems,
        totalAmount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}