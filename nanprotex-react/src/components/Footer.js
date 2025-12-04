import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-lg font-bold mb-4">NANPROTEX</h3>
            <p className="text-gray-400">Kaliteli ürünler, uygun fiyatlar</p>
          </div>
          <div>
            <h4 className="font-bold mb-4">Hızlı Linkler</h4>
            <ul className="text-gray-400 space-y-2">
              <li><a href="#" className="hover:text-white">Anasayfa</a></li>
              <li><a href="#" className="hover:text-white">Ürünler</a></li>
              <li><a href="#" className="hover:text-white">Hakkımızda</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Hukuki</h4>
            <ul className="text-gray-400 space-y-2">
              <li><a href="#" className="hover:text-white">Gizlilik</a></li>
              <li><a href="#" className="hover:text-white">Şartlar</a></li>
              <li><a href="#" className="hover:text-white">Çerezler</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">İletişim</h4>
            <p className="text-gray-400">📧 info@nanprotex.com</p>
            <p className="text-gray-400">📞 +90 (555) 123-45-67</p>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; 2025 NANPROTEX. Tüm hakları saklıdır.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
