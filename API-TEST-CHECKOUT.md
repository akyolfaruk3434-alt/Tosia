# NANPROTEX - CHECKOUT API TEST

## 1️⃣ TEST SETUP

**Admin Credentials:**
- Email: admin@nanprotex.com
- Password: admin123

**User Credentials (Register Edilecek):**
- Email: test@example.com
- Password: Test123!

---

## 2️⃣ COMPLETE ORDER FLOW

### STEP 1: Register User
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Test User",
  "email": "test@example.com",
  "password": "Test123!",
  "phone": "05551234567"
}

EXPECTED: 201 - Success, JWT Token + user data
```

### STEP 2: Get Token
Copy token from register response or login:
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "Test123!"
}

RESPONSE: { token: "eyJh..." }
```

### STEP 3: Get Products (to get product IDs)
```bash
GET http://localhost:5000/api/products
Authorization: Bearer <YOUR_TOKEN>

EXPECTED: Array of products with id, name, price, stock
```

### STEP 4: Create Order (Checkout)
```bash
POST http://localhost:5000/api/orders
Authorization: Bearer <YOUR_TOKEN>
Content-Type: application/json

{
  "items": [
    {
      "product_id": 1,
      "quantity": 2,
      "price": 99.99
    },
    {
      "product_id": 2,
      "quantity": 1,
      "price": 149.99
    }
  ],
  "total_amount": 349.97,
  "tax_amount": 62.99,
  "shipping_cost": 50,
  "shipping_address": "123 Main St, Apt 4B",
  "city": "Istanbul",
  "country": "Turkey",
  "postal_code": "34000",
  "customer_name": "Test User",
  "customer_email": "test@example.com",
  "customer_phone": "05551234567"
}

EXPECTED: 201 - Order created, order data, ✅ EMAIL SENT
```

### STEP 5: Get Order Details
```bash
GET http://localhost:5000/api/orders/1
Authorization: Bearer <YOUR_TOKEN>

EXPECTED: Full order with items, status, totals
```

### STEP 6: Update Order Status (Admin Only)
```bash
PUT http://localhost:5000/api/orders/1/status
Authorization: Bearer <ADMIN_TOKEN>
Content-Type: application/json

{
  "status": "shipped",
  "tracking_number": "TR123456789"
}

EXPECTED: Order updated, ✅ SHIPMENT EMAIL SENT
```

---

## 3️⃣ STOCK CONTROL VERIFICATION

### Check Product Stock Before Order
```bash
GET http://localhost:5000/api/products/1
Authorization: Bearer <YOUR_TOKEN>

RESPONSE:
{
  "id": 1,
  "name": "Product 1",
  "stock": 10  <- Initial stock
}
```

### After Order (Quantity: 2)
```bash
GET http://localhost:5000/api/products/1
Authorization: Bearer <YOUR_TOKEN>

RESPONSE:
{
  "id": 1,
  "name": "Product 1",
  "stock": 8  <- STOCK DECREASED BY 2 ✅
}
```

### Test Insufficient Stock
```bash
POST http://localhost:5000/api/orders
Authorization: Bearer <YOUR_TOKEN>
Content-Type: application/json

{
  "items": [
    {
      "product_id": 1,
      "quantity": 100,  <- More than available
      "price": 99.99
    }
  ],
  "total_amount": 9999,
  "tax_amount": 1799.82,
  "shipping_cost": 50,
  "shipping_address": "123 Main St",
  "city": "Istanbul",
  "country": "Turkey",
  "postal_code": "34000",
  "customer_name": "Test User",
  "customer_email": "test@example.com",
  "customer_phone": "05551234567"
}

EXPECTED: 400 - "Yetersiz stok"
{
  "success": false,
  "message": "Yetersiz stok",
  "insufficientStock": [
    {
      "product_id": 1,
      "name": "Product 1",
      "available": 8,
      "requested": 100
    }
  ]
}
```

---

## 4️⃣ ADMIN PANEL - ORDER MANAGEMENT

### Get All Orders (Admin)
```bash
GET http://localhost:5000/api/orders
Authorization: Bearer <ADMIN_TOKEN>

EXPECTED: All orders from all users
```

### Get User Orders (User)
```bash
GET http://localhost:5000/api/orders
Authorization: Bearer <USER_TOKEN>

EXPECTED: Only user's own orders
```

### Delete Order (Admin Only)
```bash
DELETE http://localhost:5000/api/orders/1
Authorization: Bearer <ADMIN_TOKEN>

EXPECTED: 200 - Order deleted
```

---

## 5️⃣ FRONTEND - CHECKOUT PAGE FLOW

1. **Add Products to Cart** → CartPage shows "Satın Al"
2. **Click "Satın Al"** → Redirects to `/checkout`
3. **Fill Form** (Name, Email, Phone, Address, City, PostalCode)
4. **Review Summary** (Subtotal, Tax, Shipping, Total)
5. **Click "Siparişi Tamamla"** → POST to `/api/orders`
6. **Success Message** → Redirects to `/orders/:id`

---

## 6️⃣ EMAIL VERIFICATION

### Environments to Configure
Create `.env` file in Backend folder:

```env
# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@nanprotex.com

# Frontend URLs
FRONTEND_URL=http://localhost:3000

# Database
DATABASE_URL=postgresql://user:password@host/database

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRY=7d
```

### Test Email (Use Mailtrap.io or Gmail)

**For Gmail:**
1. Enable 2-Factor Authentication
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Use email as SMTP_USER and app password as SMTP_PASS

---

## 7️⃣ DEBUGGING

### Check Email Service Logs
```bash
# In Backend console after order creation
✅ Order confirmation email sent to: test@example.com
✅ Shipment notification email sent to: test@example.com
```

### Check Stock Updates
```sql
SELECT id, name, stock FROM products WHERE id = 1;
```

### Check Order Creation
```sql
SELECT * FROM orders ORDER BY created_at DESC LIMIT 5;
SELECT * FROM order_items WHERE order_id = 1;
```

### Check Audit Logs
```sql
SELECT * FROM audit_logs WHERE entity_id = 1 ORDER BY created_at DESC;
```

---

## ✅ CHECKLIST

- [ ] User Registration Working
- [ ] Login & Token Generation Working
- [ ] Add to Cart Working
- [ ] Checkout Page Displays Correctly
- [ ] Stock Check Before Order (Insufficient Stock Error)
- [ ] Order Creation with Stock Deduction
- [ ] Order Confirmation Email Sent
- [ ] Admin Can View All Orders
- [ ] Admin Can Update Order Status
- [ ] Shipment Email Sent When Status = "shipped"
- [ ] User Can Cancel Order
- [ ] Audit Logs Recording Changes
- [ ] All Totals Calculated Correctly (Subtotal + Tax + Shipping)

---

## 🚀 NEXT FEATURES TO IMPLEMENT

1. Payment Gateway Integration (Stripe/PayPal)
2. Inventory Alerts (Low Stock Notifications)
3. Order Tracking Page
4. Product Reviews System
5. Wishlist/Favorites
6. Advanced Search Filters
7. Email Template Customization UI
8. Bulk Operations in Admin Panel
9. Real-time Order Notifications (WebSockets)
10. Customer Dashboard with Order History
