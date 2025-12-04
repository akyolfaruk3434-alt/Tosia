import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const Header = () => {
  const { cart, user, logout } = useApp();
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="bg-orange-500 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold">
            🏪 NANPROTEX
          </Link>

          <nav className="hidden md:flex gap-6">
            <Link to="/" className="hover:text-orange-200">
              Anasayfa
            </Link>
            <Link to="/products" className="hover:text-orange-200">
              Ürünler
            </Link>
            <Link to="/contact" className="hover:text-orange-200">
              İletişim
            </Link>
            {user?.isAdmin && (
              <Link to="/admin" className="hover:text-orange-200">
                Admin
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-4">
            <Link to="/cart" className="relative hover:text-orange-200">
              🛒 Sepet
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="flex items-center gap-3">
                <Link to="/account" className="hover:text-orange-200">
                  👤 {user.email}
                </Link>
                <button
                  onClick={logout}
                  className="bg-red-600 px-3 py-1 rounded hover:bg-red-700"
                >
                  Çıkış
                </button>
              </div>
            ) : (
              <Link to="/account" className="bg-green-600 px-3 py-1 rounded hover:bg-green-700">
                Giriş/Kayıt
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
