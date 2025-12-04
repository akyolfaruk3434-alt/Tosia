import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER || 'your-email@gmail.com',
    pass: process.env.SMTP_PASS || 'your-app-password'
  }
});

// Send Email Verification
export const sendVerificationEmail = async (email, userName, verificationToken) => {
  try {
    const verificationLink = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;

    const mailOptions = {
      from: process.env.SMTP_FROM || 'noreply@nanprotex.com',
      to: email,
      subject: 'NANPROTEX - E-posta Doğrulaması',
      html: `
        <h2>Hoş Geldiniz, ${userName}!</h2>
        <p>NANPROTEX üyesi olduğunuz için teşekkürler.</p>
        <p>E-postanızı doğrulamak için aşağıdaki linke tıklayınız:</p>
        <p><a href="${verificationLink}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">E-postayı Doğrula</a></p>
        <p>24 saat içinde doğrulama yapmalısınız. Aksi takdirde hesabınız silinecektir.</p>
        <hr>
        <p><strong>Ya da bu linki tarayıcınıza kopyalayınız:</strong></p>
        <p>${verificationLink}</p>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('✅ Verification email sent to:', email);
    return true;
  } catch (error) {
    console.error('❌ Email sending error:', error.message);
    return false;
  }
};

// Send Password Reset Email
export const sendPasswordResetEmail = async (email, userName, resetToken) => {
  try {
    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

    const mailOptions = {
      from: process.env.SMTP_FROM || 'noreply@nanprotex.com',
      to: email,
      subject: 'NANPROTEX - Şifre Sıfırlama',
      html: `
        <h2>Merhaba ${userName},</h2>
        <p>Şifrenizi sıfırlamak için aşağıdaki linke tıklayınız:</p>
        <p><a href="${resetLink}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Şifreyi Sıfırla</a></p>
        <p>Bu link 1 saat geçerli olacaktır.</p>
        <hr>
        <p><strong>Ya da bu linki tarayıcınıza kopyalayınız:</strong></p>
        <p>${resetLink}</p>
        <p><em>Eğer siz bu isteği yapmadıysanız, bu e-postayı dikkate almayınız.</em></p>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('✅ Password reset email sent to:', email);
    return true;
  } catch (error) {
    console.error('❌ Email sending error:', error.message);
    return false;
  }
};

// Send Order Confirmation Email
export const sendOrderConfirmationEmail = async (email, userName, orderId, orderItems, totalPrice) => {
  try {
    const itemsHTML = orderItems.map(item => `
      <tr>
        <td>${item.name}</td>
        <td>${item.quantity}</td>
        <td>₺${item.price}</td>
        <td>₺${item.price * item.quantity}</td>
      </tr>
    `).join('');

    const mailOptions = {
      from: process.env.SMTP_FROM || 'noreply@nanprotex.com',
      to: email,
      subject: `NANPROTEX - Siparişiniz Onaylandı (#${orderId})`,
      html: `
        <h2>Merhaba ${userName},</h2>
        <p>Siparişiniz başarıyla alındı. Teşekkürler!</p>
        <h3>Sipariş Detayları:</h3>
        <table border="1" cellpadding="10">
          <tr>
            <th>Ürün</th>
            <th>Miktar</th>
            <th>Fiyat</th>
            <th>Toplam</th>
          </tr>
          ${itemsHTML}
        </table>
        <h3>Toplam: ₺${totalPrice}</h3>
        <p>Sipariş numarası: <strong>${orderId}</strong></p>
        <p>Siparişinizin durumunu hesabınızdan kontrol edebilirsiniz.</p>
        <hr>
        <p>Sorularınız için bizimle iletişime geçebilirsiniz.</p>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('✅ Order confirmation email sent to:', email);
    return true;
  } catch (error) {
    console.error('❌ Email sending error:', error.message);
    return false;
  }
};

// Send Contact Form Response Email
export const sendContactFormResponseEmail = async (email, senderName) => {
  try {
    const mailOptions = {
      from: process.env.SMTP_FROM || 'noreply@nanprotex.com',
      to: email,
      subject: 'NANPROTEX - Mesajınız Alındı',
      html: `
        <h2>Merhaba ${senderName},</h2>
        <p>Mesajınızı aldık ve en kısa zamanda size cevap vereceğiz.</p>
        <p>Teşekkürler!</p>
        <hr>
        <p>NANPROTEX Destek Ekibi</p>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('✅ Contact form response email sent to:', email);
    return true;
  } catch (error) {
    console.error('❌ Email sending error:', error.message);
    return false;
  }
};

// Send Shipment Notification Email
export const sendShipmentNotification = async (email, orderData) => {
  try {
    const { order_id, customer_name, tracking_number } = orderData;
    
    const mailOptions = {
      from: process.env.SMTP_FROM || 'noreply@nanprotex.com',
      to: email,
      subject: `NANPROTEX - Siparişiniz Gönderildi (#${order_id})`,
      html: `
        <h2>Merhaba ${customer_name},</h2>
        <p>Siparişiniz gönderildi!</p>
        <h3>Sipariş Detayları:</h3>
        <p><strong>Sipariş No:</strong> ${order_id}</p>
        ${tracking_number ? `<p><strong>Takip No:</strong> ${tracking_number}</p>` : ''}
        <p>Siparişinizi izlemek için hesabınıza giriş yapabilirsiniz.</p>
        <p>Tahmini teslimat süresi 3-5 iş günüdür.</p>
        <hr>
        <p>Herhangi bir sorun yaşarsanız bizimle iletişime geçiniz.</p>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('✅ Shipment notification email sent to:', email);
    return true;
  } catch (error) {
    console.error('❌ Email sending error:', error.message);
    return false;
  }
};

export default transporter;
