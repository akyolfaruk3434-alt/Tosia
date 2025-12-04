import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productsService } from '../services/api';
import { useApp } from '../context/AppContext';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useApp();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await productsService.getById(id);
        setProduct(data.product || data);
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (product) {
      addToCart(product, quantity);
      alert('Sepete eklendi!');
    }
  };

  if (loading) return <div className="text-center py-12">Yükleniyor...</div>;
  if (!product) return <div className="text-center py-12">Ürün bulunamadı</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate(-1)}
          className="mb-4 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
        >
          ← Geri Dön
        </button>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8">
            {/* Image */}
            <div className="flex items-center justify-center bg-gray-200 rounded-lg overflow-hidden" style={{aspectRatio: '1'}}>
              {product.image ? (
                <img src={`http://localhost:5000${product.image}`} alt={product.name} className="w-full h-full object-contain" />
              ) : (
                <div className="text-6xl">🛍️</div>
              )}
            </div>

            {/* Details */}
            <div>
              <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
              <p className="text-gray-600 text-lg mb-4">{product.description}</p>

              <div className="mb-6">
                <span className="text-3xl font-bold text-orange-600">
                  ₺{parseFloat(product.price || 0).toFixed(2)}
                </span>
                {product.original_price && (
                  <span className="text-lg text-gray-500 line-through ml-4">
                    ₺{parseFloat(product.original_price).toFixed(2)}
                  </span>
                )}
              </div>

              <div className="mb-6">
                <p className="text-yellow-500 text-lg mb-2">
                  ⭐ {parseFloat(product.rating || 0).toFixed(1)} / 5.0
                </p>
                <p className="text-gray-600">
                  ({product.review_count || product.reviews || 0} yorum)
                </p>
              </div>

              <div className="mb-6 p-4 bg-blue-50 rounded">
                <p className="font-bold mb-2">Bilgiler:</p>
                <ul className="space-y-2 text-sm">
                  <li>📦 <strong>Kategori:</strong> {product.category || 'Bilinmiyor'}</li>
                  <li>🏷️ <strong>SKU:</strong> {product.sku || 'N/A'}</li>
                  <li>📊 <strong>Stok:</strong> {product.stock || '∞'}</li>
                </ul>
              </div>

              <div className="flex items-center gap-4 mb-6">
                <label className="font-bold">Miktar:</label>
                <div className="flex border rounded">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-2 bg-gray-200 hover:bg-gray-300"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-16 text-center border-0"
                  />
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3 py-2 bg-gray-200 hover:bg-gray-300"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                onClick={handleAddToCart}
                className="w-full bg-green-600 text-white py-3 rounded-lg text-lg font-bold hover:bg-green-700 mb-4"
              >
                🛒 Sepete Ekle
              </button>

              <button
                onClick={() => navigate('/cart')}
                className="w-full bg-orange-600 text-white py-3 rounded-lg text-lg font-bold hover:bg-orange-700"
              >
                🛒 Sepete Git
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
