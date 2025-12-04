import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { adminService, productsService } from '../services/api';
import Cropper from 'react-easy-crop';

const AdminPage = () => {
  const { user } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);

  // Dashboard
  const [dashboard, setDashboard] = useState(null);

  // Products
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    description: '',
    price: '',
    stock: '',
    rating: '',
  });
  const [editingProduct, setEditingProduct] = useState(null);
  const [productImage, setProductImage] = useState(null);
  const [productImagePreview, setProductImagePreview] = useState(null);
  
  // Image Cropper
  const [showCropper, setShowCropper] = useState(false);
  const [cropperImage, setCropperImage] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  // Orders
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Customers
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Finance
  const [finance, setFinance] = useState(null);
  const [revenue, setRevenue] = useState([]);

  // Content
  const [banners, setBanners] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [bannerForm, setBannerForm] = useState({ title: '', image_url: '', link: '' });
  const [bannerImage, setBannerImage] = useState(null);
  const [bannerImagePreview, setBannerImagePreview] = useState(null);
  const [announcementForm, setAnnouncementForm] = useState({ title: '', content: '' });

  // Messages
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Settings
  const [settings, setSettings] = useState({});
  const [admins, setAdmins] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  useEffect(() => {
    if (!user?.isAdmin) {
      navigate('/');
      return;
    }
    loadAllData();
  }, [tab]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      if (tab === 'dashboard') {
        await fetchDashboard();
      } else if (tab === 'products') {
        await fetchProducts();
      } else if (tab === 'orders') {
        await fetchOrders();
      } else if (tab === 'customers') {
        await fetchCustomers();
      } else if (tab === 'finance') {
        await fetchFinance();
      } else if (tab === 'content') {
        await fetchBanners();
        await fetchAnnouncements();
      } else if (tab === 'messages') {
        await fetchMessages();
      } else if (tab === 'settings') {
        await fetchSettings();
        await fetchAdmins();
        await fetchAuditLogs();
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Dashboard
  const fetchDashboard = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/admin/dashboard', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      if (data.success) setDashboard(data.stats);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    }
  };

  // Products
  const fetchProducts = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/products?limit=100', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      if (data.success) setProducts(data.products);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      // Validasyon
      if (!formData.name || !formData.price || !formData.stock) {
        alert('Zorunlu alanları doldurun: Ad, Fiyat, Stok');
        return;
      }

      const url = editingProduct 
        ? `http://localhost:5000/api/admin/products/${editingProduct.id}`
        : 'http://localhost:5000/api/admin/products';
      
      const method = editingProduct ? 'PUT' : 'POST';
      
      console.log('Ürün kaydediliyor:', {
        url,
        method,
        formData,
        hasImage: !!productImage
      });

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price) || 0,
          stock: parseInt(formData.stock) || 0,
          rating: parseFloat(formData.rating) || 0,
        })
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('Backend hatası:', {
          status: response.status,
          statusText: response.statusText,
          body: errorData
        });
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Ürün kayıt yanıtı:', data);

      if (data.success) {
        // Upload image if selected
        if (productImage) {
          try {
            const formDataImage = new FormData();
            formDataImage.append('image', productImage);
            
            console.log('Resim yükleniyor:', {
              productId: data.product.id,
              fileName: productImage.name,
              fileSize: productImage.size,
              fileType: productImage.type
            });

            const imageResponse = await fetch(
              `http://localhost:5000/api/admin/products/${data.product.id}/image`,
              {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
                body: formDataImage
              }
            );
            
            const imageData = await imageResponse.json();
            console.log('Resim yükleme yanıtı:', imageData);

            if (!imageResponse.ok) {
              console.warn('Resim yükleme başarısız, fakat ürün oluşturuldu:', imageData.message);
            }
          } catch (imageErr) {
            console.error('Resim yükleme hatası:', imageErr);
            alert('Ürün oluşturuldu fakat resim yüklemesi başarısız oldu');
          }
        }

        alert(editingProduct ? 'Ürün güncellendi!' : 'Ürün eklendi!');
        setFormData({ name: '', category: '', description: '', price: '', stock: '', rating: '' });
        setProductImage(null);
        setProductImagePreview(null);
        setEditingProduct(null);
        await fetchProducts();
      } else {
        console.error('Backend başarısızlık:', data);
        alert('Hata: ' + (data.message || 'Bilinmeyen hata'));
      }
    } catch (error) {
      console.error('Ürün kayıt hatası detayları:', {
        message: error.message,
        stack: error.stack,
        error
      });
      alert('Ürün kaydedilemedi: ' + error.message);
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      category: product.category,
      description: product.description || '',
      price: product.price,
      stock: product.stock,
      rating: product.rating || 0,
    });
    setProductImagePreview(product.image || null);
    setProductImage(null);
    setTab('add-product');
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Ürünü silmek istediğinize emin misiniz?')) {
      return;
    }
    try {
      const response = await fetch(`http://localhost:5000/api/admin/products/${productId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      if (data.success) {
        alert('Ürün silindi!');
        await fetchProducts();
      } else {
        alert('Hata: ' + data.message);
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Ürün silinemedi');
    }
  };

  // Orders
  const fetchOrders = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/orders', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      if (data.success) setOrders(data.orders);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const response = await fetch(`http://localhost:5000/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      });
      const data = await response.json();
      if (data.success) {
        alert('Sipariş güncellendi');
        await fetchOrders();
      }
    } catch (error) {
      console.error('Error updating order:', error);
    }
  };

  // Customers
  const fetchCustomers = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/customers', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      if (data.success) setCustomers(data.customers);
    } catch (error) {
      console.error('Error fetching customers:', error);
    }
  };

  // Finance
  const fetchFinance = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/finance/dashboard', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      if (data.success) setFinance(data.stats);
    } catch (error) {
      console.error('Error fetching finance:', error);
    }
  };

  // Content
  const fetchBanners = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/content/banners', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      if (data.success) setBanners(data.banners);
    } catch (error) {
      console.error('Error fetching banners:', error);
    }
  };

  const fetchAnnouncements = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/content/announcements', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      if (data.success) setAnnouncements(data.announcements);
    } catch (error) {
      console.error('Error fetching announcements:', error);
    }
  };

  const handleAddBanner = async (e) => {
    e.preventDefault();
    try {
      let imageUrl = bannerForm.image_url;

      // Upload image if selected
      if (bannerImage) {
        const formDataImage = new FormData();
        formDataImage.append('image', bannerImage);
        
        const imageResponse = await fetch(
          'http://localhost:5000/api/admin/banners/new/image',
          {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
            body: formDataImage
          }
        );
        
        if (imageResponse.ok) {
          const imageData = await imageResponse.json();
          imageUrl = imageData.image;
        }
      }

      const response = await fetch('http://localhost:5000/api/content/banners', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: bannerForm.title,
          image_url: imageUrl,
          link: bannerForm.link
        })
      });
      const data = await response.json();
      if (data.success) {
        alert('Banner eklendi!');
        setBannerForm({ title: '', image_url: '', link: '' });
        setBannerImage(null);
        setBannerImagePreview(null);
        await fetchBanners();
      }
    } catch (error) {
      console.error('Error adding banner:', error);
    }
  };

  // Messages
  const fetchMessages = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/messages', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      if (data.success) {
        setMessages(data.messages);
        setUnreadCount(data.messages.filter(m => m.status === 'new').length);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  // Settings
  const fetchSettings = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/settings', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      if (data.success) setSettings(data.settings);
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const fetchAdmins = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/settings/users/admins', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      if (data.success) setAdmins(data.admins);
    } catch (error) {
      console.error('Error fetching admins:', error);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/settings/logs/audit', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      if (data.success) setAuditLogs(data.logs);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
    }
  };

  const renderContent = () => {
    if (loading) return <div className="text-center py-8">Yükleniyor...</div>;

    switch (tab) {
      case 'dashboard':
        return (
          <div className="space-y-8">
            {/* KPI Cards */}
            {finance && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl shadow-lg p-6 border-l-4 border-orange-500 hover:shadow-xl transition">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-gray-600 text-sm font-medium mb-2">👥 Toplam Kullanıcı</p>
                      <p className="text-4xl font-bold text-orange-600">{finance.total_users || 0}</p>
                    </div>
                    <span className="text-3xl">👤</span>
                  </div>
                </div>
                
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl shadow-lg p-6 border-l-4 border-blue-500 hover:shadow-xl transition">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-gray-600 text-sm font-medium mb-2">📦 Toplam Ürün</p>
                      <p className="text-4xl font-bold text-blue-600">{finance.total_products || 0}</p>
                    </div>
                    <span className="text-3xl">📦</span>
                  </div>
                </div>
                
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl shadow-lg p-6 border-l-4 border-green-500 hover:shadow-xl transition">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-gray-600 text-sm font-medium mb-2">📋 Toplam Sipariş</p>
                      <p className="text-4xl font-bold text-green-600">{finance.total_orders || 0}</p>
                    </div>
                    <span className="text-3xl">📋</span>
                  </div>
                </div>
                
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl shadow-lg p-6 border-l-4 border-purple-500 hover:shadow-xl transition">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-gray-600 text-sm font-medium mb-2">💰 Toplam Gelir</p>
                      <p className="text-4xl font-bold text-purple-600">₺{parseFloat(finance.total_revenue || 0).toFixed(2)}</p>
                    </div>
                    <span className="text-3xl">💵</span>
                  </div>
                </div>
              </div>
            )}
            
            {/* Recent Orders */}
            {finance?.recent_orders && (
              <div className="bg-white rounded-xl shadow-lg p-8">
                <h3 className="text-2xl font-bold mb-6 text-gray-800">📊 Son Siparişler</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-100 rounded-lg">
                      <tr className="border-b-2 border-gray-300">
                        <th className="px-6 py-4 text-left font-bold text-gray-700">Sipariş ID</th>
                        <th className="px-6 py-4 text-left font-bold text-gray-700">Müşteri</th>
                        <th className="px-6 py-4 text-left font-bold text-gray-700">Tutar</th>
                        <th className="px-6 py-4 text-left font-bold text-gray-700">Durum</th>
                        <th className="px-6 py-4 text-left font-bold text-gray-700">Tarih</th>
                      </tr>
                    </thead>
                    <tbody>
                      {finance.recent_orders.map((order, idx) => (
                        <tr key={order.id} className={`border-b hover:bg-orange-50 transition ${idx % 2 === 0 ? 'bg-gray-50' : ''}`}>
                          <td className="px-6 py-4 font-bold text-gray-800">#{order.id}</td>
                          <td className="px-6 py-4 text-gray-700">{order.name || 'N/A'}</td>
                          <td className="px-6 py-4 font-bold text-green-600">₺{parseFloat(order.total_amount).toFixed(2)}</td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                              order.status === 'completed' ? 'bg-green-100 text-green-800' :
                              order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-gray-600 text-sm">{new Date(order.created_at).toLocaleDateString('tr-TR')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        );

      case 'products':
        return (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left font-bold">Resim</th>
                  <th className="px-6 py-3 text-left font-bold">Ürün Adı</th>
                  <th className="px-6 py-3 text-left font-bold">Kategori</th>
                  <th className="px-6 py-3 text-left font-bold">Fiyat</th>
                  <th className="px-6 py-3 text-left font-bold">Stok</th>
                  <th className="px-6 py-3 text-left font-bold">Puan</th>
                  <th className="px-6 py-3 text-left font-bold">İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-b hover:bg-gray-50">
                    <td className="px-6 py-3">
                      {product.image ? (
                        <img src={`http://localhost:5000${product.image}`} alt={product.name} className="w-12 h-12 object-cover rounded" />
                      ) : (
                        <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center text-sm">📦</div>
                      )}
                    </td>
                    <td className="px-6 py-3">{product.name}</td>
                    <td className="px-6 py-3">{product.category}</td>
                    <td className="px-6 py-3">₺{parseFloat(product.price || 0).toFixed(2)}</td>
                    <td className="px-6 py-3">{product.stock}</td>
                    <td className="px-6 py-3">⭐ {parseFloat(product.rating || 0).toFixed(1)}</td>
                    <td className="px-6 py-3">
                      <button
                        onClick={() => handleEditProduct(product)}
                        className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 mr-2 text-sm"
                      >
                        Düzenle
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product.id)}
                        className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 text-sm"
                      >
                        Sil
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case 'add-product':
        return (
          <div className="bg-white rounded-lg shadow p-8 max-w-2xl">
            <h2 className="text-2xl font-bold mb-6">{editingProduct ? 'Ürün Düzenle' : 'Yeni Ürün Ekle'}</h2>
            <form onSubmit={handleAddProduct} className="space-y-4">
              {/* Product Image */}
              <div>
                <label className="block text-sm font-bold mb-2">Ürün Resmi</label>
                <div className="flex gap-4 items-start">
                  {(productImagePreview || productImage) && (
                    <div className="w-32 h-32 bg-gray-200 rounded flex items-center justify-center flex-shrink-0 border-2 border-gray-300">
                      {productImagePreview ? (
                        <img src={productImagePreview} alt="preview" className="w-full h-full object-contain rounded" />
                      ) : (
                        <span className="text-3xl">📸</span>
                      )}
                    </div>
                  )}
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files[0]) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setCropperImage(reader.result);
                            setShowCropper(true);
                          };
                          reader.readAsDataURL(e.target.files[0]);
                        }
                      }}
                      className="w-full border rounded px-3 py-2"
                    />
                    <p className="text-xs text-gray-600 mt-1">Max 5MB, JPG/PNG - Resimi kırpabileceksiniz</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">Ürün Adı *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold mb-1">Kategori *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full border rounded px-3 py-2"
                    required
                  >
                    <option value="">Seçin</option>
                    <option value="erkek">Erkek</option>
                    <option value="kadin">Kadın</option>
                    <option value="cocuk">Çocuk</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Açıklama</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                  rows="3"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-bold mb-1">Fiyat *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full border rounded px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1">Stok</label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1">Puan</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700"
              >
                {editingProduct ? 'Ürünü Güncelle' : 'Ürün Ekle'}
              </button>
            </form>
          </div>
        );

      case 'orders':
        return (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left font-bold">ID</th>
                  <th className="px-4 py-3 text-left font-bold">Müşteri</th>
                  <th className="px-4 py-3 text-left font-bold">Tutar</th>
                  <th className="px-4 py-3 text-left font-bold">Durum</th>
                  <th className="px-4 py-3 text-left font-bold">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3">#{order.id}</td>
                    <td className="px-4 py-3">{order.name}</td>
                    <td className="px-4 py-3">₺{parseFloat(order.total_amount).toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-3 py-1 rounded text-xs font-bold ${
                        order.status === 'completed' ? 'bg-green-100 text-green-800' :
                        order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select 
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        className="text-xs border rounded px-2 py-1"
                      >
                        <option value="pending">Beklemede</option>
                        <option value="processing">İşleniyor</option>
                        <option value="shipped">Gönderildi</option>
                        <option value="completed">Tamamlandı</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case 'customers':
        return (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left font-bold">Adı</th>
                  <th className="px-4 py-3 text-left font-bold">E-mail</th>
                  <th className="px-4 py-3 text-left font-bold">Toplam Sipariş</th>
                  <th className="px-4 py-3 text-left font-bold">Harcama</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3">{customer.name}</td>
                    <td className="px-4 py-3">{customer.email}</td>
                    <td className="px-4 py-3">{customer.total_orders}</td>
                    <td className="px-4 py-3">₺{parseFloat(customer.total_spent || 0).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case 'finance':
        return (
          <div className="space-y-6">
            {finance && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <p className="text-gray-600 text-sm">Aylık Gelir</p>
                  <p className="text-3xl font-bold text-green-600">₺{parseFloat(finance.month_revenue || 0).toFixed(2)}</p>
                  <p className="text-xs text-gray-500 mt-2">{finance.month_orders} sipariş</p>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                  <p className="text-gray-600 text-sm">Günlük Gelir</p>
                  <p className="text-3xl font-bold text-blue-600">₺{parseFloat(finance.today_revenue || 0).toFixed(2)}</p>
                  <p className="text-xs text-gray-500 mt-2">{finance.today_orders} sipariş</p>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                  <p className="text-gray-600 text-sm">Toplam Gelir</p>
                  <p className="text-3xl font-bold text-purple-600">₺{parseFloat(finance.total_revenue || 0).toFixed(2)}</p>
                  <p className="text-xs text-gray-500 mt-2">{finance.total_orders} sipariş</p>
                </div>
              </div>
            )}
          </div>
        );

      case 'content':
        return (
          <div className="space-y-8">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-bold mb-4">Banner Ekle</h3>
              <form onSubmit={handleAddBanner} className="space-y-4">
                <input
                  type="text"
                  placeholder="Başlık"
                  value={bannerForm.title}
                  onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                  required
                />
                
                {/* Banner Image Upload */}
                <div>
                  <label className="block text-sm font-bold mb-2">Banner Resmi</label>
                  <div className="flex gap-4 items-start">
                    {(bannerImagePreview || bannerForm.image_url) && (
                      <div className="w-32 h-20 bg-gray-200 rounded flex items-center justify-center">
                        <img src={bannerImagePreview || bannerForm.image_url} alt="preview" className="w-full h-full object-cover rounded" />
                      </div>
                    )}
                    <div className="flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          if (e.target.files[0]) {
                            setBannerImage(e.target.files[0]);
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setBannerImagePreview(reader.result);
                            };
                            reader.readAsDataURL(e.target.files[0]);
                          }
                        }}
                        className="w-full border rounded px-3 py-2"
                        required={!bannerForm.image_url}
                      />
                      <p className="text-xs text-gray-600 mt-1">Max 5MB, JPG/PNG</p>
                    </div>
                  </div>
                </div>
                
                <input
                  type="text"
                  placeholder="Link (isteğe bağlı)"
                  value={bannerForm.link}
                  onChange={(e) => setBannerForm({ ...bannerForm, link: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                />
                <button type="submit" className="bg-orange-600 text-white px-4 py-2 rounded font-bold">
                  Banner Ekle
                </button>
              </form>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-bold mb-4">Bannerlar</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {banners.map(banner => (
                  <div key={banner.id} className="border rounded p-4">
                    <h4 className="font-bold">{banner.title}</h4>
                    <img src={banner.image_url} alt={banner.title} className="w-full h-32 object-cover rounded my-2" />
                    <p className="text-sm text-gray-600">{banner.link}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'messages':
        return (
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b">
              <h3 className="text-xl font-bold">Mesajlar ({unreadCount} okunmamış)</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-left font-bold">Adı</th>
                    <th className="px-4 py-3 text-left font-bold">E-mail</th>
                    <th className="px-4 py-3 text-left font-bold">Konu</th>
                    <th className="px-4 py-3 text-left font-bold">Durum</th>
                    <th className="px-4 py-3 text-left font-bold">Tarih</th>
                  </tr>
                </thead>
                <tbody>
                  {messages.map(msg => (
                    <tr key={msg.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3">{msg.name}</td>
                      <td className="px-4 py-3">{msg.email}</td>
                      <td className="px-4 py-3">{msg.subject}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                          msg.status === 'new' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {msg.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">{new Date(msg.created_at).toLocaleDateString('tr-TR')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-bold mb-4">Sistem Ayarları</h3>
              <div className="space-y-4">
                {Object.entries(settings).map(([key, setting]) => (
                  <div key={key} className="flex justify-between items-center pb-4 border-b">
                    <div>
                      <p className="font-bold">{key}</p>
                      <p className="text-sm text-gray-600">{setting.description}</p>
                    </div>
                    <p className="text-lg font-bold">{setting.value}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-bold mb-4">Admin Kullanıcıları</h3>
              <div className="space-y-2">
                {admins.map(admin => (
                  <div key={admin.id} className="flex justify-between items-center p-3 border rounded">
                    <div>
                      <p className="font-bold">{admin.name}</p>
                      <p className="text-sm text-gray-600">{admin.email}</p>
                    </div>
                    <span className="text-sm bg-orange-100 text-orange-800 px-3 py-1 rounded">Admin</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const tabs = [
    { id: 'dashboard', label: '📊 Gösterge Paneli', icon: '📊' },
    { id: 'products', label: '📦 Ürünler', icon: '📦' },
    { id: 'add-product', label: '➕ Ürün Ekle', icon: '➕' },
    { id: 'orders', label: '📋 Siparişler', icon: '📋' },
    { id: 'customers', label: '👥 Müşteriler', icon: '👥' },
    { id: 'finance', label: '💰 Finansal', icon: '💰' },
    { id: 'content', label: '🎨 İçerik', icon: '🎨' },
    { id: 'messages', label: '💬 Mesajlar', icon: '💬' },
    { id: 'settings', label: '⚙️ Ayarlar', icon: '⚙️' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white shadow-lg border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">N</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-800">NANPROTEX Admin</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-700">{user?.name || 'Admin'}</p>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
            <button
              onClick={() => {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                navigate('/');
              }}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
            >
              Çıkış
            </button>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-lg border-r border-gray-200 min-h-[calc(100vh-80px)] overflow-y-auto">
          <nav className="p-4 space-y-2">
            {tabs.map(tabItem => (
              <button
                key={tabItem.id}
                onClick={() => setTab(tabItem.id)}
                className={`w-full text-left px-4 py-3 rounded-lg transition font-medium flex items-center gap-3 ${
                  tab === tabItem.id
                    ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="text-xl">{tabItem.icon}</span>
                <span className="truncate">{tabItem.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto min-h-[calc(100vh-80px)]">
          <div className="p-8 max-w-6xl">
            {renderContent()}
          </div>
        </div>

        {/* Image Cropper Modal */}
        {showCropper && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-screen overflow-y-auto">
              <h2 className="text-2xl font-bold mb-4">Resmi Kırp</h2>
              
              <div className="relative w-full h-96 bg-gray-200 rounded-lg overflow-hidden mb-4">
                {cropperImage && (
                  <Cropper
                    image={cropperImage}
                    crop={crop}
                    zoom={zoom}
                    aspect={1 / 1}
                    onCropChange={setCrop}
                    onCropComplete={(croppedArea, croppedAreaPixels) => {
                      setCroppedAreaPixels(croppedAreaPixels);
                    }}
                    onZoomChange={setZoom}
                  />
                )}
              </div>

              <div className="mb-6">
                <label className="block text-sm font-bold mb-2">Zoom: {zoom.toFixed(2)}x</label>
                <input
                  type="range"
                  min="1"
                  max="3"
                  step="0.1"
                  value={zoom}
                  onChange={(e) => setZoom(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => {
                    setShowCropper(false);
                    setCropperImage(null);
                    setCrop({ x: 0, y: 0 });
                    setZoom(1);
                  }}
                  className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
                >
                  İptal
                </button>
                <button
                  onClick={async () => {
                    if (!croppedAreaPixels) {
                      alert('Lütfen kırpmayı tamamlayın');
                      return;
                    }
                    if (!cropperImage) {
                      alert('Lütfen resim seçin');
                      return;
                    }
                    
                    try {
                      const cropped = await new Promise((resolve, reject) => {
                        const canvas = document.createElement('canvas');
                        const image = new Image();
                        
                        image.onload = () => {
                          try {
                            const ctx = canvas.getContext('2d');
                            canvas.width = croppedAreaPixels.width;
                            canvas.height = croppedAreaPixels.height;
                            ctx.drawImage(
                              image,
                              croppedAreaPixels.x,
                              croppedAreaPixels.y,
                              croppedAreaPixels.width,
                              croppedAreaPixels.height,
                              0,
                              0,
                              croppedAreaPixels.width,
                              croppedAreaPixels.height
                            );
                            
                            canvas.toBlob((blob) => {
                              if (blob) {
                                const file = new File([blob], 'cropped-image.png', { type: 'image/png' });
                                resolve({ file, preview: canvas.toDataURL() });
                              } else {
                                reject(new Error('Blob oluşturulamadı'));
                              }
                            }, 'image/png');
                          } catch (err) {
                            reject(err);
                          }
                        };
                        
                        image.onerror = () => {
                          reject(new Error('Resim yüklenemedi'));
                        };
                        
                        image.src = cropperImage;
                      });
                      
                      setProductImage(cropped.file);
                      setProductImagePreview(cropped.preview);
                      setShowCropper(false);
                      setCropperImage(null);
                      setCrop({ x: 0, y: 0 });
                      setZoom(1);
                      setCroppedAreaPixels(null);
                      
                    } catch (err) {
                      console.error('Crop hata:', err);
                      alert('Resim kırpılırken hata oluştu: ' + err.message);
                    }
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Onayla
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPage;
