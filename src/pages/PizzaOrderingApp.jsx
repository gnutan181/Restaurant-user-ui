
import React, { useState, useEffect, useRef } from 'react';
import { ShoppingCart, Search, Plus, Minus, X, MapPin, Clock, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

const PizzaOrderingApp = () => {
  const [activeCategory, setActiveCategory] = useState('Pizza');
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const { cart, addToCart, updateQuantity, isUserRegistered, setIsUserRegistered, customerDetails, setCustomerDetails } = useCart();

  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  
  const categoryScrollRef = useRef(null);
  const observerRef = useRef(null);

  const categories = [
    { name: 'Burger', icon: '🍔' },
    { name: 'Pizza', icon: '🍕' },
    { name: 'Drink', icon: '🥤' },
    { name: 'Fries', icon: '🍟' },
    { name: 'Veggies', icon: '🥗' },
    { name: 'Pasta', icon: '🍝' },
    { name: 'Dessert', icon: '🍰' },
    { name: 'Sandwich', icon: '🥪' }
  ];

  // Generate items for each category
  const generateCategoryItems = (category, startId) => {
    const baseItems = {
      'Burger': ['Classic', 'Cheese', 'Veggie', 'Chicken', 'Patty', 'BBQ Burger'],
      'Pizza': ['Margherita', 'Pepperoni', 'Marinara', 'Hawaiian', 'Veggie', 'Meat'],
      'Drink': ['Coke', 'Pepsi', 'Sprite', 'Fanta', 'Lemonade', 'Iced Tea'],
      'Fries': ['Classic', 'Cheese', 'Loaded', 'Peri Peri', 'Curly', 'Sweet'],
      'Veggies': ['Caesar', 'Greek', 'Garden', 'Quinoa', 'Veggie', 'Grilled'],
      'Pasta': ['Alfredo', 'Carbonara', 'Bolognese', 'Arrabiata', 'Pesto', 'Mac & Cheese'],
      'Dessert': ['Ice', 'Brownie', 'Cheesecake', 'Tiramisu', 'Pancakes', 'Donut'],
      'Sandwich': ['Club', 'Grilled', 'BLT', 'Veggie', 'Chicken', 'Tuna']
    };

    const icons = {
      'Burger': '🍔',
      'Pizza': '🍕',
      'Drink': '🥤',
      'fries': '🍟',
      'Veggies': '🥗',
      'Pasta': '🍝',
      'Dessert': '🍰',
      'Sandwich': '🥪'
    };

    const names = baseItems[category] || ['Item'];
    const items = [];
    
    for (let i = 0; i < 18; i++) {
      items.push({
        id: startId + i,
        name: `${names[i % names.length]} ${Math.floor(i / names.length) + 1}`,
        price: Math.floor(Math.random() * 300) + 50,
        image: icons[category],
        category: category
      });
    }
    return items;
  };

  const fetchItems = async (category, pageNum) => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const itemsPerPage = 6;
    const allCategoryItems = generateCategoryItems(category, 0);
    const start = (pageNum - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const newItems = allCategoryItems.slice(start, end);
    
    setLoading(false);
    setHasMore(end < allCategoryItems.length);
    return newItems;
  };

  useEffect(() => {
    setItems([]);
    setPage(1);
    setHasMore(true);
    loadItems(activeCategory, 1);
  }, [activeCategory]);

  const loadItems = async (category, pageNum) => {
    const newItems = await fetchItems(category, pageNum);
    if (pageNum === 1) {
      setItems(newItems);
    } else {
      setItems(prev => [...prev, ...newItems]);
    }
  };

  // Infinite scroll observer
  useEffect(() => {
    const options = {
      root: null,
      rootMargin: '100px',
      threshold: 0.1
    };

    observerRef.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore && !loading) {
        const nextPage = page + 1;
        setPage(nextPage);
        loadItems(activeCategory, nextPage);
      }
    }, options);

    const sentinel = document.getElementById('scroll-sentinel');
    if (sentinel && observerRef.current) {
      observerRef.current.observe(sentinel);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [hasMore, loading, page, activeCategory]);

  const scrollCategories = (direction) => {
    if (categoryScrollRef.current) {
      const scrollAmount = 300;
      categoryScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOrderNow = () => {
    // Validate all required fields according to schema
    if (!customerDetails.name || !customerDetails.contact || !customerDetails.address) {
      alert('Please fill in all details!');
      return;
    }
    
    // Validate phone number format (basic validation)
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(customerDetails.contact)) {
      alert('Please enter a valid 10-digit phone number!');
      return;
    }

    setIsUserRegistered(true);
    alert('Details saved! You can now start ordering.');
  };

  return (
    <div className="min-h-screen bg-white">
      {!isUserRegistered && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-500 mt-5 mx-4">
          <div className="bg-[#e6e6e6]/50 rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 text-black">
            <h2 className="text-[25px] font-semibold text-center mb-3 text-black">Enter Your Details</h2>
            
            <div className="space-y-3">
              <div>
                <label className="block text-[14px] font-medium mb-1">Name *</label>
                <input
                  type="text"
                  placeholder="full name"
                  value={customerDetails.name}
                  onChange={(e) => setCustomerDetails({ ...customerDetails, name: e.target.value })}
                  className="w-full h-7.5 px-4 py-3 bg-white rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300"
                  required
                />
              </div>

              <div>
                <label className="block text-[14px] font-medium mb-1">Number of Person</label>
                <div className="flex items-center justify-between bg-white rounded-lg px-4 py-3 h-7.5">
                  <button
                    onClick={() => setCustomerDetails({ ...customerDetails, persons: Math.max(2, customerDetails.persons - 2) })}
                    className="w-8 h-6 flex items-center justify-center text-gray-600 hover:bg-gray-200 rounded"
                  >
                    <Minus size={20} />
                  </button>
                  <span className="text-lg font-medium">{customerDetails.persons}</span>
                  <button
                    onClick={() => setCustomerDetails({ ...customerDetails, persons:  Math.min(8, customerDetails.persons + 2) })}
                    className="w-8 h-6 flex items-center justify-center text-gray-600 hover:bg-gray-200 rounded"
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[14px] font-medium mb-1">Address *</label>
                <input
                  type="text"
                  placeholder="address"
                  value={customerDetails.address}
                  onChange={(e) => setCustomerDetails({ ...customerDetails, address: e.target.value })}
                  className="w-full h-7.5 px-4 py-3 bg-white rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300"
                  required
                />
              </div>

              <div>
                <label className="block text-[14px] font-medium mb-1">Contact (10 digits) *</label>
                <input
                  type="tel"
                  placeholder="phone"
                  maxLength="10"
                  value={customerDetails.contact}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, ''); // Only allow digits
                    setCustomerDetails({ ...customerDetails, contact: value });
                  }}
                  className="w-full h-7.5 px-4 py-3 bg-white rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300"
                  required
                />
              </div>
            </div>

            <button
              onClick={handleOrderNow}
              className="w-fit px-2 mt-4 mx-auto bg-[#2c2c2c] text-white py-3 rounded-lg hover:bg-gray-900 flex items-center"
            >
              Order Now
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className={`fixed top-0 left-0 right-0 z-100 bg-white p-6 ${
        isUserRegistered ? 'opacity-100' : 'opacity-75'
      }`}>
        <div className="max-w-6xl mx-auto">
          <h1 className="text-xl font-medium text-[#231100] mb-1">Good evening</h1>
          <p className="text-[#231100] text-sm">Place your order here</p>
          
          {/* Search Bar */}
          <div className="mt-3 relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300"
            />
          </div>

          <div className="mt-2 relative">
            <button
              onClick={() => scrollCategories('left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 hover:bg-gray-100"
            >
              <ChevronLeft size={20} />
            </button>
            
            <div
              ref={categoryScrollRef}
              className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide px-10"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {categories.map(cat => (
                <button
                  key={cat.name}
                  onClick={() => setActiveCategory(cat.name)}
                  className={`flex flex-col items-center justify-center min-w-15 h-15 rounded-xl border border-[#616161] transition-all ${
                    activeCategory === cat.name
                      ? 'bg-[#616161] text-white'
                      : 'bg-white text-[#616161]'
                  }`}
                >
                  <span className="text-2xl mb-1">{cat.icon}</span>
                  <span className="text-xs">{cat.name}</span>
                </button>
              ))}
            </div>
            
            <button
              onClick={() => scrollCategories('right')}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 hover:bg-gray-100"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className={`pt-[230px] pb-24 ${isUserRegistered ? 'opacity-100' : 'opacity-50'}`}>
        <div className="max-w-6xl mx-auto px-6 h-[calc(100vh-30px)] overflow-y-auto">
          <h2 className="text-3xl font-semibold text-[#2f2f2f] mb-6">{activeCategory}</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-2">
            {filteredItems.map(item => {
              const cartItem = cart.find(ci => ci.id === item.id);
              return (
                <div key={item.id} className="rounded-xl overflow-hidden duration-200 shadow-lg flex flex-col justify-between">
                 
                  <div className="h-21 flex items-center justify-center text-6xl relative overflow-hidden group rounded-2xl">
  <div className="w-[174px] h-[84px] transform group-hover:scale-110 transition-transform flex items-center justify-center">
    {item.image}
  </div>
</div>
                  <div className="p-2 bg-[#D9d9d9]">
                    <h3 className="text-lg font-medium text-[#232323]">{item.name}</h3>
                    <div className="flex justify-between mb-1">
                      <p className="text-[#272727] font-medium text-sm">₹ {item.price}</p>
                      {cartItem ? (
                        <div className="flex items-center justify-center rounded-lg">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-8 h-8 flex items-center justify-center border-2 border-[#bfbfbf] text-[#989898] rounded-lg"
                          >
                            <span className="text-xl font-semibold" style={{ marginTop: '-2px' }}>−</span>
                          </button>
                          <span className="w-8 text-center font-bold text-[#101010] text-lg">
                            {cartItem.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-8 h-8 flex items-center justify-center border-2 border-[#888888] text-[#101010] rounded-lg"
                          >
                            <span className="text-xl font-semibold" style={{ marginTop: '-2px' }}>+</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => addToCart(item)}
                          className="text-black font-medium text-2xl pr-3"
                        >
                          +
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Loading Spinner */}
          {loading && (
            <div className="flex flex-col justify-center items-center py-12 space-y-3">
              <Loader2 className="animate-spin text-gray-600" size={48} />
              <p className="text-gray-500 text-sm animate-pulse">Loading {activeCategory} items...</p>
            </div>
          )}

          {/* Scroll Sentinel */}
          <div id="scroll-sentinel" className="h-4" />

          {filteredItems.length === 0 && !loading && (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No items found</h3>
              <p className="text-gray-500">Try searching with different keywords</p>
            </div>
          )}
        </div>
      </div>

      <div className="fixed bottom-8 left-0 right-7 flex justify-end mt-2">
        <button
          onClick={() => navigate('/cart')}
          className="bg-[#505050] text-white px-13 py-2.5 rounded-3xl font-bold"
        >
          Next 
        </button>
      </div>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
};

export default PizzaOrderingApp;