import React, { useState } from 'react';

function Wishlist() {
  const [wishlist, setWishlist] = useState([
    { id: 1, product: 'Organic Apples', price: '₹250', image: 'https://via.placeholder.com/80' },
    { id: 2, product: 'Fresh Tomatoes', price: '₹120', image: 'https://via.placeholder.com/80' },
    { id: 3, product: 'Organic Honey', price: '₹350', image: 'https://via.placeholder.com/80' },
  ]);

  const handleRemove = (idToRemove) => {
    // Filter out the item with the matching ID to create a new list
    const updatedWishlist = wishlist.filter(item => item.id !== idToRemove);
    setWishlist(updatedWishlist);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto min-h-screen bg-gray-50">
      <h2 className="text-3xl font-bold mb-6 text-pink-600">❤️ My Wishlist</h2>

      {wishlist.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-gray-500 text-lg">Your wishlist is empty.</p>
          <p className="text-gray-400 mt-2">Start adding some items you love!</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {wishlist.map((item) => (
            <div
              key={item.id}
              className="flex items-center bg-white shadow-lg p-4 rounded-xl transition-transform transform hover:scale-[1.01]"
            >
              <img src={item.image} alt={item.product} className="w-20 h-20 rounded-lg object-cover mr-4" />
              <div className="flex-1">
                <h3 className="font-semibold text-xl text-gray-800">{item.product}</h3>
                <p className="text-green-600 font-bold text-lg mt-1">{item.price}</p>
              </div>
              <button
                onClick={() => handleRemove(item.id)}
                className="bg-red-500 hover:bg-red-600 text-white font-medium px-5 py-2 rounded-full transition-colors"
                aria-label={`Remove ${item.product} from wishlist`}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Wishlist;