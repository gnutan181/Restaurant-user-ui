// // src/context/CartContext.js
// import { createContext, useContext, useState } from "react";
// import { useNavigate } from "react-router-dom";

// const CartContext = createContext();

// export const CartProvider = ({ children }) => {
//   const [cart, setCart] = useState([]);
//   const [isUserRegistered, setIsUserRegistered] = useState(false);
//   const [customerDetails, setCustomerDetails] = useState({
//     name: '',
//     persons: 2,
//     address: '',
//     contact: ''
//   });
// const navigate = useNavigate();
//   const addToCart = (item) => {
//     if (!isUserRegistered) {
//       alert("Please fill in your details first before ordering!");
//       return;
//     }

//     const existingItem = cart.find((cartItem) => cartItem.id === item.id);
//     if (existingItem) {
//       setCart(
//         cart.map((cartItem) =>
//           cartItem.id === item.id
//             ? { ...cartItem, quantity: cartItem.quantity + 1 }
//             : cartItem
//         )
//       );
//     } else {
//       setCart([...cart, { ...item, quantity: 1 }]);
//     }
//   };

// const updateQuantity = (itemId, change) => {
//     const updatedCart = cart
//       .map((item) =>
//         item.id === itemId
//           ? { ...item, quantity: Math.max(0, item.quantity + change) }
//           : item
//       )
//       .filter((item) => item.quantity > 0);

//     setCart(updatedCart);

//     // 🔁 If cart becomes empty, go home
//     if (updatedCart.length === 0) {
//       navigate("/");
//     }
//   };

//   const removeFromCart = (itemId) => {
//     const updatedCart = cart.filter((item) => item.id !== itemId);
//     setCart(updatedCart);

//     // 🔁 If cart becomes empty, go home
//     if (updatedCart.length === 0) {
//       navigate("/");
//     }
//   };
//   const clearCart = () => setCart([]);

//   return (
//     <CartContext.Provider
//       value={{
//         cart,
//         addToCart,
//         updateQuantity,
//         removeFromCart,
//         clearCart,
//         isUserRegistered,
//         setCart,
//         setIsUserRegistered,customerDetails, setCustomerDetails
//       }}
//     >
//       {children}
//     </CartContext.Provider>
//   );
// };

// // ✅ Custom Hook for easy use
// export const useCart = () => useContext(CartContext);
import React, { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [isUserRegistered, setIsUserRegistered] = useState(false);
  const [customerDetails, setCustomerDetails] = useState({
    name: '',
    persons: 2,
    address: '',
    contact: ''
  });

  // Add item to cart
  const addToCart = (item) => {
    if (!isUserRegistered) {
      alert('Please fill in your details first before ordering!');
      return;
    }
    
    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    if (existingItem) {
      setCart(cart.map(cartItem =>
        cartItem.id === item.id
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      ));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  // Update quantity of item in cart
  const updateQuantity = (itemId, change) => {
    setCart(cart.map(item =>
      item.id === itemId
        ? { ...item, quantity: Math.max(0, item.quantity + change) }
        : item
    ).filter(item => item.quantity > 0));
  };

  // Remove item from cart
  const removeFromCart = (itemId) => {
    setCart(cart.filter(item => item.id !== itemId));
  };

  // Clear entire cart
  const clearCart = () => {
    setCart([]);
  };

  // Reset customer details
  const resetCustomerDetails = () => {
    setCustomerDetails({
      name: '',
      persons: 2,
      address: '',
      contact: ''
    });
    setIsUserRegistered(false);
  };

  // Calculate cart totals
  const getCartTotals = () => {
    const itemTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryCharge = 50;
    const taxes = 5;
    const grandTotal = itemTotal + deliveryCharge + taxes;
    
    return {
      itemTotal,
      deliveryCharge,
      taxes,
      grandTotal
    };
  };

  const value = {
    cart,
    setCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    isUserRegistered,
    setIsUserRegistered,
    customerDetails,
    setCustomerDetails,
    resetCustomerDetails,
    getCartTotals
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export default CartContext;