import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const CheckoutPage = () => {
  const { user, cart, clearCart } = useApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [orderCreated, setOrderCreated] = useState(false);

  const [formData, setFormData] = useState({
    customer_name: user?.name || '',
    customer_email: user?.email || '',
    customer_phone: '',
    shipping_address: '',
    city: '',
    country: 'Türkiye',
    postal_code: '',
  });

  const TAX_RATE = 0.18;
  const SHIPPING_COST = 50;
  const FREE_SHIPPING_LIMIT = 500;

  // Calculate totals
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const isEligibleForFreeShipping = subtotal >= FREE_SHIPPING_LIMIT;
  const shippingCost = isEligibleForFreeShipping ? 0 : SHIPPING_COST;
  const taxAmount = (subtotal + shippingCost) * TAX_RATE;
  const total = subtotal + shippingCost + taxAmount;

  useEffect(() => {
    if (!user) {
      navigate('/account');
      return;
    }
    if (cart.length === 0) {
      navigate('/cart');
      return;
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    
    if (!formData.shipping_address || !formData.city || !formData.postal_code) {
      alert('Lütfen tüm adres bilgilerini doldurunuz');
      return;
    }

    setLoading(true);
    try {
      // Create order
      const orderResponse = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          items: cart.map(item => ({
            product_id: item.id,
            quantity: item.quantity,
            price: item.price
          })),
          total_amount: total,
          tax_amount: taxAmount,
          shipping_cost: shippingCost,
          shipping_address: `${formData.shipping_address}, ${formData.city} ${formData.postal_code}, ${formData.country}`,
          customer_name: formData.customer_name,
          customer_email: formData.customer_email,
          customer_phone: formData.customer_phone
        })
      });

      const orderData = await orderResponse.json();

      if (orderData.success) {
        setOrderCreated(true);
        clearCart();
        
        // Redirect to order confirmation after 3 seconds
        setTimeout(() => {
          navigate(`/orders/${orderData.order.id}`);
        }, 3000);
      } else {
        alert('Sipariş oluşturulamadı: ' + orderData.message);
      }
    } catch (error) {
      console.error('Error creating order:', error);
      alert('Sipariş oluşturulurken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  if (orderCreated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center max-w-md">
          <div className="text-green-600 text-6xl mb-4">✓</div>
          <h1 className="text-2xl font-bold mb-2">Sipariş Başarılı!</h1>
          <p className="text-gray-600 mb-4">Siparişiniz alındı. Detaylarını kontrol etmek için yönlendiriliyorsunuz...</p>
          <div className="animate-spin h-8 w-8 border-4 border-orange-600 border-t-transparent rounded-full mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">Ödeme Sayfası</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleCreateOrder} className="space-y-6">
              {/* Personal Info */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold mb-4">Kişisel Bilgiler</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold mb-2">Ad Soyad *</label>
                    <input
                      type="text"
                      name="customer_name"
                      value={formData.customer_name}
                      onChange={handleInputChange}
                      className="w-full border rounded px-3 py-2"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold mb-2">E-mail *</label>
                    <input
                      type="email"
                      name="customer_email"
                      value={formData.customer_email}
                      onChange={handleInputChange}
                      className="w-full border rounded px-3 py-2"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold mb-2">Telefon *</label>
                    <input
                      type="tel"
                      name="customer_phone"
                      value={formData.customer_phone}
                      onChange={handleInputChange}
                      className="w-full border rounded px-3 py-2"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold mb-4">Teslimat Adresi</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold mb-2">Adres *</label>
                    <textarea
                      name="shipping_address"
                      value={formData.shipping_address}
                      onChange={handleInputChange}
                      className="w-full border rounded px-3 py-2"
                      rows="3"
                      placeholder="Sokak, Bina No, Apt. No vb."
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold mb-2">Şehir *</label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        className="w-full border rounded px-3 py-2"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold mb-2">Posta Kodu *</label>
                      <input
                        type="text"
                        name="postal_code"
                        value={formData.postal_code}
                        onChange={handleInputChange}
                        className="w-full border rounded px-3 py-2"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold mb-2">Ülke</label>
                    <input
                      type="text"
                      name="country"
                      value={formData.country}
                      onChange={handleInputChange}
                      className="w-full border rounded px-3 py-2"
                      disabled
                    />
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold mb-4">Sipariş Özeti</h2>
                <div className="space-y-3">
                  {cart.map(item => (
                    <div key={item.id} className="flex justify-between py-2 border-b">
                      <div>
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-sm text-gray-600">Adet: {item.quantity}</p>
                      </div>
                      <p className="font-semibold">₺{(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-orange-600 text-white py-3 rounded font-bold hover:bg-orange-700 disabled:bg-gray-400"
              >
                {loading ? 'İşleniyor...' : 'Siparişi Tamamla'}
              </button>
            </form>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-8">
              <h2 className="text-xl font-bold mb-4">Özet</h2>

              <div className="space-y-3 py-4 border-b">
                <div className="flex justify-between">
                  <span>Ara Toplam:</span>
                  <span>₺{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Kargo:</span>
                  <span>
                    {isEligibleForFreeShipping ? (
                      <span className="text-green-600 font-bold">Ücretsiz</span>
                    ) : (
                      <>₺{shippingCost.toFixed(2)}</>
                    )}
                  </span>
                </div>
                {isEligibleForFreeShipping && (
                  <p className="text-xs text-green-600">✓ Ücretsiz kargo için gerekli tutara ulaştınız!</p>
                )}
              </div>

              <div className="space-y-3 py-4 border-b">
                <div className="flex justify-between">
                  <span>KDV (18%):</span>
                  <span>₺{taxAmount.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between py-4 text-lg font-bold">
                <span>Toplam:</span>
                <span className="text-orange-600">₺{total.toFixed(2)}</span>
              </div>

              <div className="bg-blue-50 p-4 rounded mt-6">
                <p className="text-xs text-gray-600">
                  <strong>ℹ️ Bilgi:</strong> Ödeme sistemi şu anda demo modundadır. Gerçek ödeme alınmamaktadır.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
