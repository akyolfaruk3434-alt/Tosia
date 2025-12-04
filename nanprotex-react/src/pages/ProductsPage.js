import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { productsService } from '../services/api';
import { useApp } from '../context/AppContext';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    minPrice: '',
    maxPrice: '',
    sortBy: 'popular',
    search: '',
  });
  const { addToCart } = useApp();
  const params = useParams();

  useEffect(() => {
    fetchProducts();
  }, [filters]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data } = await productsService.getAll(filters);
      setProducts(data.products);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2">Ürün Kataloğu</h1>
          <p className="text-gray-600 text-lg">Binlerce kaliteli ürün arasından seçim yapın</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-4">
              <h3 className="text-xl font-bold mb-6 text-gray-800">Filtreler</h3>

              <div className="mb-6">
                <label className="block text-sm font-bold mb-3 text-gray-700">Kategori</label>
                <select
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-orange-500 focus:outline-none transition"
                >
                  <option value="">Tümü</option>
                  <option value="erkek">Erkek</option>
                  <option value="kadin">Kadın</option>
                  <option value="cocuk">Çocuk</option>
                </select>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-bold mb-3 text-gray-700">Min Fiyat</label>
                <input
                  type="number"
                  value={filters.minPrice}
                  onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-orange-500 focus:outline-none transition"
                  placeholder="0"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-bold mb-3 text-gray-700">Max Fiyat</label>
                <input
                  type="number"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-orange-500 focus:outline-none transition"
                  placeholder="10000"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-bold mb-3 text-gray-700">Sıralama</label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-orange-500 focus:outline-none transition"
                >
                  <option value="popular">Popüler</option>
                  <option value="price-asc">Fiyat (Düşük)</option>
                  <option value="price-desc">Fiyat (Yüksek)</option>
                  <option value="rating">Puan</option>
                </select>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="flex-1">
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white rounded-xl p-12 text-center">
                <p className="text-gray-600 text-lg">Aradığınız ürün bulunamadı 😔</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <div key={product.id} className="group bg-white rounded-xl shadow-md hover:shadow-2xl transition-all overflow-hidden flex flex-col h-full hover:scale-105">
                    <div className="relative w-full pt-[100%] bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-4xl overflow-hidden">
                      {product.image ? (
                        <img src={`http://localhost:5000${product.image}`} alt={product.name} className="absolute top-0 left-0 w-full h-full object-contain group-hover:scale-110 transition" />
                      ) : (
                        <span className="absolute">🛍️</span>
                      )}
                      <div className="absolute top-3 right-3 bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                        ⭐ {parseFloat(product.rating || 0).toFixed(1)}
                      </div>
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="font-bold text-lg mb-2 text-gray-800 group-hover:text-orange-600 transition line-clamp-2">{product.name}</h3>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2 flex-1">{product.description}</p>
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-orange-600 font-bold text-xl">
                          ₺{parseFloat(product.price || 0).toFixed(2)}
                        </span>
                        {product.original_price && (
                          <span className="text-gray-400 line-through text-sm">
                            ₺{parseFloat(product.original_price || 0).toFixed(2)}
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Link
                          to={`/products/${product.id}`}
                          className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 text-center font-medium transition"
                        >
                          Detay
                        </Link>
                        <button
                          onClick={() => addToCart(product)}
                          className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 font-medium transition"
                        >
                          Sepete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
