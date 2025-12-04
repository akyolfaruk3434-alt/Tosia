# NANPROTEX Backend API

Full-featured Node.js + Express + MongoDB e-commerce backend API with authentication, product management, order processing, and admin controls.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js 4.18.2
- **Database:** MongoDB + Mongoose ODM
- **Authentication:** JWT + bcryptjs
- **Validation:** express-validator
- **File Upload:** Multer
- **Email:** Nodemailer
- **Payment:** Stripe (ready to integrate)
- **Rate Limiting:** express-rate-limit
- **CORS:** cors middleware
- **Development:** nodemon

## Project Structure

```
Backend/
├── models/
│   ├── User.js          # User schema with auth methods
│   ├── Product.js       # Product catalog schema
│   ├── Order.js         # Order management schema
│   ├── Cart.js          # Shopping cart schema
│   └── Message.js       # Contact/support messages
├── routes/
│   ├── auth.js          # Authentication (register, login, verify, reset)
│   ├── products.js      # Product CRUD and search
│   ├── cart.js          # Shopping cart operations
│   ├── orders.js        # Order management
│   ├── users.js         # User profile and preferences
│   ├── contact.js       # Contact form and support messages
│   └── admin.js         # Admin dashboard and management
├── server.js            # Main Express server
├── package.json         # Dependencies and scripts
├── .env.example         # Environment variables template
└── README.md            # Documentation
```

## Installation

### Prerequisites
- Node.js 14+ and npm
- MongoDB (local or cloud - Atlas)
- Git

### Setup Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   ```bash
   # Copy example to .env
   cp .env.example .env
   
   # Edit .env with your values
   # Required: MONGODB_URI, JWT_SECRET, SMTP credentials
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Start Production Server**
   ```bash
   npm start
   ```

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Routes

#### Register
- **POST** `/auth/register`
- Payload: `{ name, email, password, phone, acceptTerms }`
- Returns: `{ token, refreshToken, user }`

#### Login
- **POST** `/auth/login`
- Payload: `{ email, password }`
- Returns: `{ token, refreshToken, user }`

#### Verify Email
- **POST** `/auth/verify-email`
- Payload: `{ token }`

#### Forgot Password
- **POST** `/auth/forgot-password`
- Payload: `{ email }`

#### Reset Password
- **POST** `/auth/reset-password`
- Payload: `{ token, password }`

#### Get Current User
- **GET** `/auth/me`
- Headers: `Authorization: Bearer {token}`

### Product Routes

#### Get All Products
- **GET** `/products?page=1&limit=12&category=erkek&sortBy=newest`
- Query: `page, limit, category, search, minPrice, maxPrice, rating, sortBy`
- Returns: `{ products, pagination }`

#### Get Featured Products
- **GET** `/products/featured`
- Returns: `{ products }`

#### Get Single Product
- **GET** `/products/:id`
- Returns: `{ product }`

#### Create Product (Admin)
- **POST** `/products`
- Headers: `Authorization: Bearer {token}`
- Payload: `{ name, price, description, category, stock, ... }`

#### Update Product (Admin)
- **PUT** `/products/:id`
- Headers: `Authorization: Bearer {token}`
- Payload: `{ name, price, stock, ... }`

#### Delete Product (Admin)
- **DELETE** `/products/:id`
- Headers: `Authorization: Bearer {token}`

### Cart Routes

#### Get Cart
- **GET** `/cart`
- Headers: `Authorization: Bearer {token}`
- Returns: `{ cart, summary }`

#### Add to Cart
- **POST** `/cart`
- Headers: `Authorization: Bearer {token}`
- Payload: `{ productId, quantity, attributes }`

#### Update Cart Item
- **PUT** `/cart/:itemIndex`
- Headers: `Authorization: Bearer {token}`
- Payload: `{ quantity }`

#### Remove from Cart
- **DELETE** `/cart/:itemIndex`
- Headers: `Authorization: Bearer {token}`

#### Clear Cart
- **DELETE** `/cart`
- Headers: `Authorization: Bearer {token}`

#### Apply Coupon
- **POST** `/cart/apply-coupon`
- Headers: `Authorization: Bearer {token}`
- Payload: `{ code }`

#### Set Shipping
- **POST** `/cart/shipping`
- Headers: `Authorization: Bearer {token}`
- Payload: `{ method, cost }`

### Order Routes

#### Get My Orders
- **GET** `/orders?page=1&limit=10&status=pending`
- Headers: `Authorization: Bearer {token}`
- Returns: `{ orders, pagination }`

#### Get Order Details
- **GET** `/orders/:id`
- Headers: `Authorization: Bearer {token}`
- Returns: `{ order }`

#### Create Order
- **POST** `/orders`
- Headers: `Authorization: Bearer {token}`
- Payload: `{ items, paymentMethod, billingAddress, shippingAddress, shippingMethod }`

#### Cancel Order
- **POST** `/orders/:id/cancel`
- Headers: `Authorization: Bearer {token}`
- Payload: `{ reason }`

#### Request Return
- **POST** `/orders/:id/return-request`
- Headers: `Authorization: Bearer {token}`
- Payload: `{ reason }`

### User Routes

#### Get Profile
- **GET** `/users/profile`
- Headers: `Authorization: Bearer {token}`
- Returns: `{ user }`

#### Update Profile
- **PUT** `/users/profile`
- Headers: `Authorization: Bearer {token}`
- Payload: `{ name, phone, bio, avatar }`

#### Change Password
- **PUT** `/users/password`
- Headers: `Authorization: Bearer {token}`
- Payload: `{ currentPassword, newPassword, confirmPassword }`

#### Add Address
- **POST** `/users/addresses`
- Headers: `Authorization: Bearer {token}`
- Payload: `{ type, street, city, state, zipCode, country, isDefault }`

#### Get Addresses
- **GET** `/users/addresses`
- Headers: `Authorization: Bearer {token}`
- Returns: `{ addresses }`

#### Update Address
- **PUT** `/users/addresses/:addressId`
- Headers: `Authorization: Bearer {token}`
- Payload: `{ type, street, city, ... }`

#### Delete Address
- **DELETE** `/users/addresses/:addressId`
- Headers: `Authorization: Bearer {token}`

#### Update Preferences
- **PUT** `/users/preferences`
- Headers: `Authorization: Bearer {token}`
- Payload: `{ newsletter, notifications, theme }`

#### Get Statistics
- **GET** `/users/statistics`
- Headers: `Authorization: Bearer {token}`
- Returns: `{ statistics }`

### Contact Routes

#### Submit Contact Form
- **POST** `/contact`
- Payload: `{ senderName, senderEmail, subject, category, message }`

#### Get Message Status
- **GET** `/contact/status/:messageId`
- Returns: `{ status, priority, adminReply, repliedAt }`

### Admin Routes

#### Get Dashboard
- **GET** `/admin/dashboard`
- Headers: `Authorization: Bearer {admin-token}`
- Returns: `{ dashboard }`

#### Get All Users
- **GET** `/admin/users?page=1&limit=20&role=user`
- Headers: `Authorization: Bearer {admin-token}`

#### Get All Orders
- **GET** `/admin/orders?page=1&status=pending`
- Headers: `Authorization: Bearer {admin-token}`

#### Update Order Status
- **PUT** `/admin/orders/:id/status`
- Headers: `Authorization: Bearer {admin-token}`
- Payload: `{ status, note, trackingNumber }`

#### Get Revenue Analytics
- **GET** `/admin/revenue?period=monthly`
- Headers: `Authorization: Bearer {admin-token}`
- Returns: `{ revenue }`

#### Get Analytics
- **GET** `/admin/analytics`
- Headers: `Authorization: Bearer {admin-token}`
- Returns: `{ analytics }`

#### Get Top Products
- **GET** `/admin/top-products`
- Headers: `Authorization: Bearer {admin-token}`

#### Get Messages (Admin)
- **GET** `/admin/messages?page=1&status=new`
- Headers: `Authorization: Bearer {admin-token}`

#### Reply to Message
- **PUT** `/admin/messages/:id/reply`
- Headers: `Authorization: Bearer {admin-token}`
- Payload: `{ reply }`

#### Resolve Message
- **PUT** `/admin/messages/:id/resolve`
- Headers: `Authorization: Bearer {admin-token}`
- Payload: `{ resolution }`

## Environment Variables

See `.env.example` for all variables:

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/nanprotex

# JWT
JWT_SECRET=your-secret-key-change-this-in-production
JWT_EXPIRE=7d

# CORS
FRONTEND_URL=http://localhost:3000

# Email (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@nanprotex.com

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLIC_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_DIR=./uploads

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
```

## Database Models

### User Model
- Basic info: name, email, phone, password, avatar, bio
- Addresses: array with type, street, city, state, zipCode, country
- Account: role, isActive, isVerified
- Verification: verificationToken, resetPasswordToken
- Preferences: newsletter, notifications, theme
- Statistics: totalOrders, totalSpent, loyaltyPoints
- Timestamps: createdAt, updatedAt, lastLogin

### Product Model
- Basic: name, sku, description, category, subCategory
- Pricing: price, originalPrice, discount, discountedPrice
- Inventory: stock, lowStockAlert, isAvailable
- Media: images array, thumbnail
- Attributes: colors, sizes, material, dimensions
- Ratings: rating, reviews count
- Shipping: weight, costs, duration
- SEO: metaTitle, metaDescription, keywords
- Admin: vendor, isActive, isFeatured

### Order Model
- Items: array with product, quantity, price, total, attributes
- Pricing: subtotal, discount, tax, shipping, total
- Addresses: billingAddress, shippingAddress
- Payment: paymentMethod, paymentStatus, transactionId
- Shipping: shippingMethod, trackingNumber, carrier, dates
- Status: orderStatus, statusHistory
- Returns: returnRequested, returnReason, refundStatus
- Metadata: source, ipAddress, userAgent

### Cart Model
- Items: array with product, quantity, price, discounts, attributes
- Pricing: subtotal, discount, tax, shipping, total
- Metadata: itemCount, uniqueItems, lastUpdated
- Discount: discountCode, discountPercentage

### Message Model
- Sender: name, email, phone
- Content: subject, category, message, attachments
- Status: status, priority
- Response: adminReply, repliedBy, repliedAt
- Escalation: isEscalated, escalatedTo
- Resolution: resolution, resolutionDate
- Feedback: satisfactionRating, satisfactionComment

## Authentication

- **JWT Token**: Included in `Authorization: Bearer {token}` header
- **Token Expiry**: Default 7 days
- **Refresh Token**: Use `/auth/refresh-token` to get new token
- **Password Hashing**: bcryptjs with 10 salt rounds
- **Password Reset**: Token-based with 1-hour expiry

## Error Handling

Standard error response format:
```json
{
  "message": "Error description",
  "error": "Additional details"
}
```

HTTP Status Codes:
- 200: Success
- 201: Created
- 400: Bad Request (validation error)
- 401: Unauthorized (missing/invalid token)
- 403: Forbidden (insufficient permissions)
- 404: Not Found
- 500: Server Error

## Rate Limiting

- 100 requests per 15 minutes per IP
- Headers returned: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

## CORS

- Configured for frontend URL from `.env`
- Allows credentials
- Supports all HTTP methods

## Deployment

### Production Checklist

1. **Environment Setup**
   - Set `NODE_ENV=production`
   - Use strong `JWT_SECRET`
   - Use cloud MongoDB (Atlas)
   - Configure SMTP for real email service
   - Set up Stripe production keys
   - Use secure HTTPS

2. **Database**
   - Create indexes for frequently queried fields
   - Set up regular backups
   - Enable authentication

3. **Security**
   - Use environment variables for all secrets
   - Enable CORS only for your domain
   - Implement rate limiting
   - Add security headers
   - Use HTTPS/TLS

4. **Monitoring**
   - Set up error logging
   - Monitor API performance
   - Track usage metrics

### Deploy to Heroku

```bash
# Login to Heroku
heroku login

# Create app
heroku create nanprotex-api

# Set environment variables
heroku config:set JWT_SECRET=your-secret
heroku config:set MONGODB_URI=your-mongodb-uri

# Deploy
git push heroku main
```

### Deploy to AWS/DigitalOcean

1. Push code to GitHub
2. Connect deployment service to repository
3. Set environment variables in deployment platform
4. Configure domain and SSL
5. Set up monitoring and logging

## Development

### Run with Hot Reload
```bash
npm run dev
```

### Run Tests (when added)
```bash
npm test
```

### Seed Database (when added)
```bash
npm run seed
```

## API Testing

### Using Postman

1. Create collection for NANPROTEX API
2. Add environment variables:
   - `baseUrl`: http://localhost:5000/api
   - `token`: JWT token from login response
3. Import API requests from provided Postman collection

### Using cURL

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'

# Get products
curl http://localhost:5000/api/products
```

## Next Steps

- [ ] Email service integration (Nodemailer)
- [ ] Stripe payment integration
- [ ] Image upload handling (Multer)
- [ ] Automated testing (Jest)
- [ ] API documentation (Swagger/OpenAPI)
- [ ] Logging and monitoring
- [ ] GraphQL API (optional)
- [ ] WebSocket for real-time updates
- [ ] Multi-language support
- [ ] SEO sitemap generation

## Support

For issues or questions, contact: support@nanprotex.com

## License

Proprietary - NANPROTEX © 2024
