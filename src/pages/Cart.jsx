
import React, {  useState } from 'react';
import { useCart } from '../context/CartContext';
import { Search, Plus, Minus, MapPin, Clock, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, setCart, customerDetails } = useCart();
  const [showCookingInstructions, setShowCookingInstructions] = useState(false);
  const [cookingInstructions, setCookingInstructions] = useState('');
  const [deliveryOption, setDeliveryOption] = useState('Take Away');
  const [isSwipeStarted, setIsSwipeStarted] = useState(false);
  const [swipeProgress, setSwipeProgress] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  // Calculate totals
  const calculateTotal = () => {
    const itemTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryCharge = 50;
    const taxes = 5;
    return {
      itemTotal,
      deliveryCharge,
      taxes,
      grandTotal: itemTotal + deliveryCharge + taxes
    };
  };
  const totals = calculateTotal();

  // Prepare order data according to schema
  const prepareOrderData = () => {
    return {
      type: deliveryOption, // "Dine In" or "Take Away"
      customer: customerDetails.name,
      phone: customerDetails.contact,
      amount: totals.grandTotal,
      address: customerDetails.address,
      status: "processing", // Default status
      instruction: cookingInstructions || "",
      persons: customerDetails.persons || null,
      cart :cart,
      table: deliveryOption === "Dine In" ? null : null, // You can assign table logic here
    };
  };
console.log(cart)
  // Submit order to backend
  const submitOrder = async () => {
    try {
      console.log("ed")
      setIsSubmitting(true);
      const orderData = prepareOrderData();
      console.log(orderData,"orderData")
      // Replace with your actual API endpoint
      const response = await axios.post('https://restaurant-backend-fawn.vercel.app/api/orders', orderData);
      if (response?.data?.success) {
        // console.log(response)
        // Clear cart after successful order
        setCart([]);
        setCookingInstructions('');
        
       
        
        // Navigate to thank you page or home
        navigate('/thanks');
      }
    } catch (error) {
      console.error('Error submitting order:', error);
      alert('Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle swipe gestures
  const handleSwipeStart = () => {
    if (cart.length === 0) return;
    setIsSwipeStarted(true);
    setSwipeProgress(0);
  };

  const handleSwipeMove = (e) => {
    if (!isSwipeStarted) return;
    const touch = e.touches ? e.touches[0] : e;
    const container = e.currentTarget;
    const rect = container.getBoundingClientRect();
    const progress = Math.min(Math.max((touch.clientX - rect.left) / rect.width, 0), 1);
    setSwipeProgress(progress);
  };

  const handleSwipeEnd = async() => {
    if (swipeProgress > 0.8) {
      if (navigator.vibrate) {
        navigator.vibrate([100, 50, 100]);
      }
      // console.log("submit")
     await submitOrder();
    }
    setIsSwipeStarted(false);
    setSwipeProgress(0);
  };



  return (
    <div>
      <div className="fixed inset-0 bg-white z-5000 overflow-y-auto">
        <div className={`max-w-2xl mx-auto p-6 ${showCookingInstructions ? 'blur-[2px]' : 'none'}`}>
          <h1 className="text-xl font-medium text-[#231100] mb-1">Good evening</h1>
          <p className="text-[#231100] text-sm">Place your order here</p>
          
          {/* Search Bar */}
          <div className="mt-3 relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search"
              className="w-full pl-10 pr-4 py-3 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300"
            />
          </div>

          {/* Cart Items */}
          <div className={`space-y-3 mb-6 mt-4 ${showCookingInstructions ? 'blur-[2px]' : 'none'}`}>
            {cart?.map(item => (
              <div key={item.id} className="flex items-center gap-4 bg-white rounded-lg p-4 h-44 shadow-md">
                <div className="w-1/2 rounded-lg flex items-center justify-center text-4xl">
                  {item?.image}
                </div>
                <div className='w-1/2'>
                  <div className='flex justify-between'>
                    <div className="py-2">
                      <h3 className="font-medium text-black text-[18px]">{item.name}</h3>
                      <p className="text-black text-[12px] py-1">₹ {item.price}</p>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className='flex items-start pt-1'
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="27" height="27" viewBox="0 0 24 24">
                        <path fill="#E04444" d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10s-4.477 10-10 10m0-11.414L9.172 7.757L7.757 9.172L10.586 12l-2.829 2.828l1.415 1.415L12 13.414l2.828 2.829l1.415-1.415L13.414 12l2.829-2.828l-1.415-1.415z" strokeWidth="0.5" stroke="#E04444"/>
                      </svg>
                    </button>
                  </div>
                  <div className="flex justify-end gap-3 mt-2">
                    <button
                      onClick={() => updateQuantity(item.id, -1)}
                      className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-50"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-8 text-center font-medium">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, 1)}
                      className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-50"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Cooking Instructions Button */}
          <button
            onClick={() => setShowCookingInstructions(true)}
            className="text-gray-500 text-sm mb-6 hover:text-gray-700"
          >
            Add cooking instructions (optional)
          </button>

          {/* Delivery Options */}
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setDeliveryOption('Dine In')}
              className={`flex-1 py-3 rounded-full transition-colors ${
                deliveryOption === 'Dine In'
                  ? 'bg-gray-800 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Dine In
            </button>
            <button
              onClick={() => setDeliveryOption('Take Away')}
              className={`flex-1 py-3 rounded-full transition-colors ${
                deliveryOption === 'Take Away'
                  ? 'bg-gray-800 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Take Away
            </button>
          </div>

          {/* Order Summary */}
          <div className="bg-yellow-50 rounded-lg p-4 space-y-2 mb-6">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Item Total</span>
              <span className="font-medium">₹{totals.itemTotal}.00</span>
            </div>
            <div className="flex justify-between text-sm border-b border-gray-200 pb-2">
              <span className="text-gray-600">Delivery Charge</span>
              <span className="font-medium">₹{totals.deliveryCharge}</span>
            </div>
            <div className="flex justify-between text-sm border-b border-gray-200 pb-2">
              <span className="text-gray-600">Taxes</span>
              <span className="font-medium">₹{totals.taxes}.00</span>
            </div>
            <div className="flex justify-between text-lg font-semibold pt-2">
              <span>Grand Total</span>
              <span>₹{totals.grandTotal}.00</span>
            </div>
          </div>

          {/* Customer Details */}
          <div className="bg-white rounded-lg p-4 mb-6 border border-gray-200">
            <h3 className="font-semibold mb-2">Your details</h3>
            <p className="text-gray-700">{customerDetails.name}, {customerDetails.contact}</p>
            {customerDetails.persons && (
              <p className="text-gray-600 text-sm">Persons: {customerDetails.persons}</p>
            )}
            <div className="flex items-start gap-2 mt-2 text-sm text-gray-600">
              <MapPin size={16} className="mt-1 shrink-0" />
              <p>Delivery at {deliveryOption === 'Dine In' ? 'Restaurant' : 'Home'} - {customerDetails.address}</p>
            </div>
            <div className="flex items-center gap-2 mt-2 text-sm text-green-600">
              <Clock size={16} />
              <p>Delivery in 42 mins</p>
            </div>
          </div>

          {/* Swipe to Order */}
          <div 
            className="bg-gray-100 rounded-full p-2 relative overflow-hidden cursor-grab active:cursor-grabbing select-none"
            onMouseDown={handleSwipeStart}
            onMouseMove={handleSwipeMove}
            onMouseUp={handleSwipeEnd}
            onMouseLeave={handleSwipeEnd}
            onTouchStart={handleSwipeStart}
            onTouchMove={handleSwipeMove}
            onTouchEnd={handleSwipeEnd}
          >
            {/* Progress bar */}
            <div 
              className="absolute inset-0 bg-linear-to-r from-green-400 to-green-500 transition-all duration-100 rounded-full"
              style={{ width: `${swipeProgress * 100}%` }}
            />
            
            <div className="relative flex items-center justify-between">
              <button 
                className="bg-white rounded-full p-4 shadow-lg z-10 transition-all duration-100"
                style={{ 
                  transform: `translateX(${swipeProgress * (window.innerWidth > 640 ? 350 : 250)}px) scale(${1 + swipeProgress * 0.1})`,
                  boxShadow: swipeProgress > 0.5 ? '0 10px 30px rgba(74, 222, 128, 0.5)' : '0 4px 6px rgba(0, 0, 0, 0.1)'
                }}
              >
                <div className="text-3xl font-extrabold">→</div>
              </button>
              <span className={`font-medium mx-auto z-10 transition-colors ${swipeProgress > 0.8 ? 'text-white' : 'text-gray-700'}`}>
                {swipeProgress > 0.8 ? '✓ Release to Order!' : isSubmitting ? 'Processing...' : 'Swipe to Order'}
              </span>
            </div>
          </div>
          
          {/* Order Confirmation Message */}
          {swipeProgress > 0 && swipeProgress < 0.8 && (
            <div className="text-center mt-4 text-sm text-gray-500 animate-pulse">
              Keep swiping... {Math.round(swipeProgress * 100)}%
            </div>
          )}

          {isSubmitting && (
            <div className="text-center mt-4 text-sm text-blue-600">
              Submitting your order...
            </div>
          )}
        </div>
      </div>

      {/* Cooking Instructions Modal */}
      {showCookingInstructions && (
        <>
          <div className="fixed inset-0  bg-opacity-50 flex flex-col items-center justify-center p-4 z-6000">
            <button onClick={() => setShowCookingInstructions(false)}>
              <svg xmlns="http://www.w3.org/2000/svg" width="61" height="61" viewBox="0 0 24 24">
                <path fill="#282828" d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10s-4.477 10-10 10m0-11.414L9.172 7.757L7.757 9.172L10.586 12l-2.829 2.828l1.415 1.415L12 13.414l2.828 2.829l1.415-1.415L13.414 12l2.829-2.828l-1.415-1.415z" strokeWidth="0.9" stroke="#000"/>
              </svg>
            </button>
            <div className="bg-white rounded-xl max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Add Cooking instructions</h2>
              </div>
              
              <textarea
                value={cookingInstructions}
                onChange={(e) => setCookingInstructions(e.target.value)}
                className="w-full h-32 px-4 py-3 bg-gray-50 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-gray-300 mb-4"
                placeholder="Enter your cooking instructions here..."
                maxLength={500}
              />
              
              <p className="text-xs text-gray-500 mb-6">
                The restaurant will try its best to follow your request. However, refunds or cancellations in this regard won't be possible
              </p>

              <div className="flex gap-3">
                {/* <button
                  onClick={() => {
                    setCookingInstructions('');
                    setShowCookingInstructions(false);
                  }}
                  className="flex-1 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button> */}
                <button
                  onClick={() => setShowCookingInstructions(false)}
                  className="flex-1 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-900"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;