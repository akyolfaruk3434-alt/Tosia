import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productsService } from '../services/api';
import { useApp } from '../context/AppContext';

const HomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useApp();

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        const { data } = await productsService.getAll({ limit: 8, sortBy: 'rating' });
        setFeaturedProducts(data.products);
      } catch (error) {
        console.error('Error fetching featured products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFeaturedProducts();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-600 text-white py-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="inline-block mb-4">
            <span className="text-6xl">🛍️</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-4">NANPROTEX</h1>
          <p className="text-xl md:text-2xl mb-2 font-light">Premium Alışveriş Deneyimi</p>
          <p className="text-lg mb-8 opacity-90">En iyi fiyatlarla kaliteli ürünler, hızlı kargo</p>
          <Link
            to="/products"
            className="inline-block bg-white text-orange-600 px-10 py-4 rounded-full font-bold hover:bg-gray-100 transition shadow-lg hover:shadow-xl"
          >
            Alışverişe Başla →
          </Link>
        </div>
      </div>

      {/* Kategoriler */}
      <div className="max-w-7xl mx-auto px-4 py-20">
        <h2 className="text-3xl md:text-4xl font-bold mb-2 text-center">Kategoriler</h2>
        <p className="text-gray-600 text-center mb-12">Aradığınız ürünleri kolayca bulun</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {['Erkek', 'Kadın', 'Çocuk', 'Aksesuar'].map((cat) => (
            <Link
              key={cat}
              to={`/products?category=${cat.toLowerCase()}`}
              className="group bg-white rounded-xl p-8 text-center hover:shadow-xl transition shadow-md hover:scale-105"
            >
              <div className="text-5xl mb-4 group-hover:scale-125 transition">
                {cat === 'Erkek' && '👔'}
                {cat === 'Kadın' && '👗'}
                {cat === 'Çocuk' && '👶'}
                {cat === 'Aksesuar' && '✨'}
              </div>
              <p className="font-bold text-lg text-gray-800 group-hover:text-orange-600 transition">{cat}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Öne Çıkan Ürünler */}
      <div className="max-w-7xl mx-auto px-4 py-20">
        <h2 className="text-3xl md:text-4xl font-bold mb-2 text-center">Öne Çıkan Ürünler</h2>
        <p className="text-gray-600 text-center mb-12">Müşterilerimizin favorileri</p>
        {loading ? (
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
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
  );
};

export default HomePage;
