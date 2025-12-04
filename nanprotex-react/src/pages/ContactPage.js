import React, { useState } from 'react';
import { contactService } from '../services/api';

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await contactService.sendMessage(formData);
      setSuccess('Mesajınız gönderildi!');
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setError('Mesaj gönderilmedi. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-12 text-center">İletişim</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Contact Info */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold mb-4">İletişim Bilgileri</h2>
              
              <div className="space-y-4">
                <div>
                  <p className="font-bold">📞 Telefon</p>
                  <p className="text-gray-600">+90 (555) 123-45-67</p>
                </div>
                <div>
                  <p className="font-bold">📧 Email</p>
                  <p className="text-gray-600">info@nanprotex.com</p>
                </div>
                <div>
                  <p className="font-bold">📍 Adres</p>
                  <p className="text-gray-600">
                    NANPROTEX Merkezi<br />
                    İstanbul, Türkiye
                  </p>
                </div>
                <div>
                  <p className="font-bold">🕐 Çalışma Saatleri</p>
                  <p className="text-gray-600">
                    Pazartesi - Cuma: 09:00 - 18:00<br />
                    Cumartesi: 10:00 - 16:00<br />
                    Pazar: Kapalı
                  </p>
                </div>
              </div>
            </div>

            {/* FAQ */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">Sık Sorulan Sorular</h2>
              <div className="space-y-3 text-sm">
                <details className="cursor-pointer">
                  <summary className="font-bold">Kargo ne kadar sürer?</summary>
                  <p className="text-gray-600 mt-2">2-3 iş günü içinde kargo gönderilir.</p>
                </details>
                <details className="cursor-pointer">
                  <summary className="font-bold">İade nasıl yapılır?</summary>
                  <p className="text-gray-600 mt-2">30 gün içinde sonuç almaz ve ürün olmaz.</p>
                </details>
                <details className="cursor-pointer">
                  <summary className="font-bold">Ödeme yöntemleri?</summary>
                  <p className="text-gray-600 mt-2">Kredi kartı, banka transferi, kapıda ödeme.</p>
                </details>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold mb-6">Bize Yazın</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold mb-1">Ad Soyad *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">Konu *</label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">Mesaj *</label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows="5"
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>

              {success && <p className="text-green-600 text-sm">{success}</p>}
              {error && <p className="text-red-600 text-sm">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? 'Gönderiliyor...' : 'Gönder'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
