# API Testing Guide

Complete examples for testing all NANPROTEX Backend API endpoints.

## Prerequisites

- Backend running on `http://localhost:5000`
- Save JWT tokens from auth responses to use in subsequent requests

## Quick Reference

### 1. Authentication Flow

#### Register New User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Ahmet Yılmaz",
    "email": "ahmet@example.com",
    "password": "SecurePass123!",
    "phone": "+905551234567",
    "acceptTerms": "true"
  }'
```

**Response:**
```json
{
  "message": "Kayıt başarılı",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Ahmet Yılmaz",
    "email": "ahmet@example.com",
    "role": "user"
  }
}
```

#### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ahmet@example.com",
    "password": "SecurePass123!"
  }'
```

#### Get Current User
```bash
# Replace TOKEN with actual JWT token
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer TOKEN"
```

#### Verify Email
```bash
curl -X POST http://localhost:5000/api/auth/verify-email \
  -H "Content-Type: application/json" \
  -d '{
    "token": "verification-token-from-email"
  }'
```

#### Forgot Password
```bash
curl -X POST http://localhost:5000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ahmet@example.com"
  }'
```

#### Reset Password
```bash
curl -X POST http://localhost:5000/api/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "token": "reset-token-from-email",
    "password": "NewPassword123!"
  }'
```

---

### 2. Product Management

#### Get All Products (with filters)
```bash
# Basic
curl http://localhost:5000/api/products

# With pagination
curl "http://localhost:5000/api/products?page=1&limit=12"

# With category filter
curl "http://localhost:5000/api/products?category=erkek"

# With search
curl "http://localhost:5000/api/products?search=tişört"

# With price range
curl "http://localhost:5000/api/products?minPrice=100&maxPrice=500"

# With sorting
curl "http://localhost:5000/api/products?sortBy=price-asc"
# sortBy options: newest, price-asc, price-desc, rating, popular

# Combined filters
curl "http://localhost:5000/api/products?category=erkek&sortBy=price-desc&limit=20"
```

#### Get Featured Products
```bash
curl http://localhost:5000/api/products/featured
```

#### Get Single Product
```bash
curl http://localhost:5000/api/products/507f1f77bcf86cd799439011
```

#### Get Products by Category
```bash
curl "http://localhost:5000/api/products/category/erkek?page=1&limit=12"

# Categories: erkek, kadın, çocuk, aksesuar, spor, diğer
```

#### Create Product (Admin Only)
```bash
curl -X POST http://localhost:5000/api/products \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mavi Tişört",
    "price": 199.99,
    "originalPrice": 299.99,
    "discount": 33,
    "description": "Kaliteli mavi tişört, %100 pamuk",
    "category": "erkek",
    "stock": 50,
    "tags": ["mavi", "tişört", "pamuk"]
  }'
```

#### Update Product (Admin Only)
```bash
curl -X PUT http://localhost:5000/api/products/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "price": 179.99,
    "stock": 45,
    "isFeatured": true
  }'
```

#### Delete Product (Admin Only)
```bash
curl -X DELETE http://localhost:5000/api/products/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

---

### 3. Shopping Cart

#### Get Cart
```bash
curl -X GET http://localhost:5000/api/cart \
  -H "Authorization: Bearer TOKEN"
```

#### Add to Cart
```bash
curl -X POST http://localhost:5000/api/cart \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "507f1f77bcf86cd799439011",
    "quantity": 2,
    "attributes": {
      "size": "L",
      "color": "mavi"
    }
  }'
```

#### Update Cart Item Quantity
```bash
# itemIndex starts from 0
curl -X PUT http://localhost:5000/api/cart/0 \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "quantity": 3
  }'
```

#### Remove Item from Cart
```bash
curl -X DELETE http://localhost:5000/api/cart/0 \
  -H "Authorization: Bearer TOKEN"
```

#### Clear Entire Cart
```bash
curl -X DELETE http://localhost:5000/api/cart \
  -H "Authorization: Bearer TOKEN"
```

#### Apply Coupon Code
```bash
curl -X POST http://localhost:5000/api/cart/apply-coupon \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "SUMMER2024"
  }'
```

#### Set Shipping Method
```bash
curl -X POST http://localhost:5000/api/cart/shipping \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "method": "express",
    "cost": 25.00
  }'
# method options: standard, express, overnight, pickup
```

---

### 4. Orders

#### Get My Orders
```bash
# All orders
curl http://localhost:5000/api/orders \
  -H "Authorization: Bearer TOKEN"

# With pagination
curl "http://localhost:5000/api/orders?page=1&limit=10" \
  -H "Authorization: Bearer TOKEN"

# Filter by status
curl "http://localhost:5000/api/orders?status=delivered" \
  -H "Authorization: Bearer TOKEN"
```

#### Get Order Details
```bash
curl http://localhost:5000/api/orders/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer TOKEN"
```

#### Create Order
```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "product": "507f1f77bcf86cd799439011",
        "quantity": 2,
        "price": 199.99
      }
    ],
    "paymentMethod": "credit-card",
    "shippingMethod": "express",
    "billingAddress": {
      "name": "Ahmet Yılmaz",
      "street": "Atatürk Cad. No:123",
      "city": "Istanbul",
      "state": "Istanbul",
      "zipCode": "34000",
      "country": "Turkey",
      "email": "ahmet@example.com",
      "phone": "+905551234567"
    },
    "shippingAddress": {
      "name": "Ahmet Yılmaz",
      "street": "Atatürk Cad. No:123",
      "city": "Istanbul",
      "state": "Istanbul",
      "zipCode": "34000",
      "country": "Turkey"
    },
    "customerMessage": "Lütfen öğleden sonra teslim edin"
  }'
```

#### Cancel Order
```bash
curl -X POST http://localhost:5000/api/orders/507f1f77bcf86cd799439011/cancel \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reason": "Siparişi iptal etmek istiyorum"
  }'
```

#### Request Return
```bash
curl -X POST http://localhost:5000/api/orders/507f1f77bcf86cd799439011/return-request \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reason": "Ürün benim beklentimi karşılamadı"
  }'
```

---

### 5. User Profile

#### Get Profile
```bash
curl http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer TOKEN"
```

#### Update Profile
```bash
curl -X PUT http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Ahmet Yılmaz Updated",
    "phone": "+905559876543",
    "bio": "Moda ve teknoloji tutkunu"
  }'
```

#### Change Password
```bash
curl -X PUT http://localhost:5000/api/users/password \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "currentPassword": "SecurePass123!",
    "newPassword": "NewPassword456!",
    "confirmPassword": "NewPassword456!"
  }'
```

#### Get Addresses
```bash
curl http://localhost:5000/api/users/addresses \
  -H "Authorization: Bearer TOKEN"
```

#### Add Address
```bash
curl -X POST http://localhost:5000/api/users/addresses \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "home",
    "street": "Atatürk Cad. No:123",
    "city": "Istanbul",
    "state": "Istanbul",
    "zipCode": "34000",
    "country": "Turkey",
    "isDefault": true
  }'
```

#### Update Address
```bash
# Replace ADDRESS_ID with actual address ID
curl -X PUT http://localhost:5000/api/users/addresses/ADDRESS_ID \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "city": "Ankara",
    "state": "Ankara"
  }'
```

#### Delete Address
```bash
curl -X DELETE http://localhost:5000/api/users/addresses/ADDRESS_ID \
  -H "Authorization: Bearer TOKEN"
```

#### Update Preferences
```bash
curl -X PUT http://localhost:5000/api/users/preferences \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "newsletter": true,
    "notifications": true,
    "theme": "dark"
  }'
```

#### Get Statistics
```bash
curl http://localhost:5000/api/users/statistics \
  -H "Authorization: Bearer TOKEN"
```

---

### 6. Contact & Support

#### Submit Contact Form
```bash
curl -X POST http://localhost:5000/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "senderName": "Ali Demir",
    "senderEmail": "ali@example.com",
    "senderPhone": "+905551234567",
    "subject": "Ürün Hakkında Soru",
    "category": "support",
    "message": "Bu ürünün beden numaraları ne olabilir?"
  }'
```

#### Get Message Status
```bash
curl http://localhost:5000/api/contact/status/507f1f77bcf86cd799439011
```

---

### 7. Admin Functions

#### Get Dashboard
```bash
curl http://localhost:5000/api/admin/dashboard \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

#### Get All Users
```bash
# All users
curl http://localhost:5000/api/admin/users \
  -H "Authorization: Bearer ADMIN_TOKEN"

# Filter by role
curl "http://localhost:5000/api/admin/users?role=user&page=1" \
  -H "Authorization: Bearer ADMIN_TOKEN"

# Search
curl "http://localhost:5000/api/admin/users?search=ahmet" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

#### Get User Details
```bash
curl http://localhost:5000/api/admin/users/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

#### Update User (Admin)
```bash
curl -X PUT http://localhost:5000/api/admin/users/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "role": "admin",
    "isActive": true,
    "isVerified": true
  }'
```

#### Get All Orders (Admin)
```bash
curl "http://localhost:5000/api/admin/orders?page=1&status=pending" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

#### Update Order Status (Admin)
```bash
curl -X PUT http://localhost:5000/api/admin/orders/507f1f77bcf86cd799439011/status \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "shipped",
    "trackingNumber": "TR123456789",
    "note": "Kargo şirketi ile gönderildi"
  }'
```

#### Get Revenue Analytics
```bash
curl "http://localhost:5000/api/admin/revenue?period=monthly" \
  -H "Authorization: Bearer ADMIN_TOKEN"
# period: daily, weekly, monthly, yearly
```

#### Get General Analytics
```bash
curl http://localhost:5000/api/admin/analytics \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

#### Get Top Products
```bash
curl http://localhost:5000/api/admin/top-products \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

#### Get Support Messages (Admin)
```bash
curl "http://localhost:5000/api/admin/messages?status=new&page=1" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

#### Reply to Message (Admin)
```bash
curl -X PUT http://localhost:5000/api/admin/messages/507f1f77bcf86cd799439011/reply \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reply": "Teşekkür ederiz. Sorunuz hakkında bilgilendirildiniz."
  }'
```

#### Resolve Message (Admin)
```bash
curl -X PUT http://localhost:5000/api/admin/messages/507f1f77bcf86cd799439011/resolve \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "resolution": "Sorunu çözdüğümüzü umuyoruz."
  }'
```

---

## Testing with Postman

1. Import collection: `NANPROTEX-API.postman_collection.json`
2. Set environment variables:
   - `baseUrl`: http://localhost:5000/api
   - `userToken`: (auto-populated after login)
   - `adminToken`: (auto-populated after admin login)

3. Run requests in order:
   - Auth → Register
   - Auth → Login
   - Products → Get All
   - Cart → Add Item
   - Orders → Create
   - Admin → Dashboard

---

## Common HTTP Status Codes

- **200** - Success
- **201** - Created
- **400** - Bad Request (validation error)
- **401** - Unauthorized (invalid/missing token)
- **403** - Forbidden (insufficient permissions)
- **404** - Not Found
- **500** - Server Error

## Error Response Format

```json
{
  "message": "Hata açıklaması",
  "error": "Detaylı bilgi (varsa)"
}
```

## Tips

- Save tokens from login for subsequent requests
- Use `Bearer ` prefix for Authorization header
- All dates in ISO 8601 format (2024-01-15T10:30:00Z)
- Prices in Turkish Lira (₺)
- Phone numbers with +90 prefix for Turkey

---

Ready to test! 🚀
