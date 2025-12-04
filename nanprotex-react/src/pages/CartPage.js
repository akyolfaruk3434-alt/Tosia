import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const CartPage = () => {
  const { cart, removeFromCart, updateCartQuantity, clearCart, user } = useApp();
  const navigate = useNavigate();

  const subtotal = cart.reduce((sum, item) => sum + (parseFloat(item.price || 0) * item.quantity), 0);
  const tax = subtotal * 0.18;
  const total = subtotal + tax;

  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert('Sepet boş!');
      return;
    }
    if (!user) {
      alert('Lütfen giriş yapınız');
      navigate('/account');
      return;
    }
    navigate('/checkout');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-2 text-gray-800">Alışveriş Sepeti</h1>
        <p className="text-gray-600 text-lg mb-8">Seçtikleriniz</p>

        {cart.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-16 text-center">
            <div className="text-6xl mb-4">🛒</div>
            <p className="text-2xl text-gray-600 mb-8">Sepetiniz boş görünüyor</p>
            <Link to="/products" className="inline-block bg-gradient-to-r from-orange-500 to-red-600 text-white px-8 py-4 rounded-full font-bold hover:shadow-lg transition">
              Alışverişe Devam Et →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                {cart.map((item, idx) => (
                  <div key={item.id} className={`flex items-center gap-6 p-6 hover:bg-orange-50 transition ${idx !== cart.length - 1 ? 'border-b border-gray-200' : ''}`}>
                    <div className="w-28 h-28 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center text-3xl flex-shrink-0 overflow-hidden">
                      {item.image ? (
                        <img src={`http://localhost:5000${item.image}`} alt={item.name} className="w-full h-full object-contain" />
                      ) : (
                        '🛍️'
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-gray-800 mb-2">{item.name}</h3>
                      <p className="text-orange-600 font-bold text-lg">₺{parseFloat(item.price || 0).toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                      <button
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        className="px-3 py-2 bg-white rounded hover:bg-gray-200 font-bold text-gray-700 transition"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateCartQuantity(item.id, parseInt(e.target.value) || 1)}
                        className="w-14 text-center bg-gray-100 border-0 font-bold"
                      />
                      <button
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        className="px-3 py-2 bg-white rounded hover:bg-gray-200 font-bold text-gray-700 transition"
                      >
                        +
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg text-gray-800">₺{(parseFloat(item.price || 0) * item.quantity).toFixed(2)}</p>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-red-600 hover:text-red-700 text-sm font-medium mt-2 transition"
                      >
                        ✕ Sil
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <div>
              <div className="bg-white rounded-xl shadow-lg p-8 sticky top-20">
                <h2 className="text-2xl font-bold mb-6 text-gray-800">Sipariş Özeti</h2>

                <div className="space-y-4 mb-6 pb-6 border-b border-gray-200">
                  <div className="flex justify-between text-gray-700">
                    <span className="font-medium">Ara Toplam:</span>
                    <span>₺{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span className="font-medium">Vergi (KDV %18):</span>
                    <span className="text-orange-600 font-bold">₺{tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span className="font-medium">Kargo:</span>
                    <span className="text-green-600">Ücretsiz</span>
                  </div>
                </div>

                <div className="flex justify-between text-xl font-bold mb-6">
                  <span>Toplam:</span>
                  <span className="text-orange-600">₺{total.toFixed(2)}</span>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 mb-2"
                >
                  Satın Al
                </button>
                <button
                  onClick={() => navigate('/products')}
                  className="w-full bg-gray-600 text-white py-2 rounded-lg hover:bg-gray-700"
                >
                  Alışverişe Devam Et
                </button>
                <button
                  onClick={clearCart}
                  className="w-full text-red-600 py-2 rounded-lg hover:bg-red-50 mt-2"
                >
                  Sepeti Boşalt
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
