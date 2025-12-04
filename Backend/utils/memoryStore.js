// In-Memory Data Store (Demo mode when MongoDB is not available)
// This store persists data in memory during the application lifecycle

class MemoryStore {
  constructor() {
    this.users = [];
    this.products = [];
    this.orders = [];
    this.reviews = [];
    this.contacts = [];
    this.nextUserId = 1;
    this.nextProductId = 1;
    this.nextOrderId = 1;
    this.nextReviewId = 1;
    this.nextContactId = 1;

    // Initialize with sample data
    this.initializeSampleData();
  }

  initializeSampleData() {
    // Sample products
    this.products = [
      {
        _id: this.nextProductId++,
        name: 'Erkek T-Shirt',
        description: 'Kaliteli 100% pamuk erkek t-shirt',
        price: 99.99,
        stock: 50,
        category: 'erkek',
        image: '👕',
        rating: 4.5,
        reviews: 12
      },
      {
        _id: this.nextProductId++,
        name: 'Kadın Elbise',
        description: 'Şık ve rahat kadın elbisesi',
        price: 149.99,
        stock: 30,
        category: 'kadin',
        image: '👗',
        rating: 4.7,
        reviews: 18
      },
      {
        _id: this.nextProductId++,
        name: 'Çocuk Gömlek',
        description: 'Çocuklar için renkli gömlek',
        price: 79.99,
        stock: 40,
        category: 'cocuk',
        image: '👔',
        rating: 4.3,
        reviews: 8
      }
    ];

    // Sample admin user for testing
    this.users.push({
      _id: this.nextUserId++,
      name: 'Admin',
      email: 'admin@nanprotex.com',
      password: 'admin123', // In real app, this would be hashed
      phone: '05551234567',
      isAdmin: true,
      isVerified: true,
      role: 'admin',
      createdAt: new Date(),
      lastLogin: new Date()
    });
  }

  // USER METHODS
  findUser(query) {
    if (query.email) {
      return this.users.find(u => u.email === query.email);
    }
    if (query._id) {
      return this.users.find(u => u._id === query._id);
    }
    return null;
  }

  createUser(userData) {
    const newUser = {
      _id: this.nextUserId++,
      ...userData,
      createdAt: new Date(),
      isVerified: false,
      isAdmin: false,
      orders: [],
      wishlist: [],
      addresses: []
    };
    this.users.push(newUser);
    return newUser;
  }

  updateUser(userId, updates) {
    const user = this.users.find(u => u._id === userId);
    if (user) {
      Object.assign(user, updates);
      user.updatedAt = new Date();
    }
    return user;
  }

  getAllUsers() {
    return this.users;
  }

  // PRODUCT METHODS
  findProduct(id) {
    return this.products.find(p => p._id === id);
  }

  getAllProducts(filters = {}) {
    let products = [...this.products];

    if (filters.category) {
      products = products.filter(p => p.category === filters.category);
    }

    if (filters.search) {
      const search = filters.search.toLowerCase();
      products = products.filter(p =>
        p.name.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search)
      );
    }

    if (filters.minPrice) {
      products = products.filter(p => p.price >= filters.minPrice);
    }

    if (filters.maxPrice) {
      products = products.filter(p => p.price <= filters.maxPrice);
    }

    return products;
  }

  createProduct(productData) {
    const newProduct = {
      _id: this.nextProductId++,
      ...productData,
      createdAt: new Date(),
      rating: 0,
      reviews: 0
    };
    this.products.push(newProduct);
    return newProduct;
  }

  updateProduct(productId, updates) {
    const product = this.products.find(p => p._id === productId);
    if (product) {
      Object.assign(product, updates);
      product.updatedAt = new Date();
    }
    return product;
  }

  deleteProduct(productId) {
    const index = this.products.findIndex(p => p._id === productId);
    if (index !== -1) {
      this.products.splice(index, 1);
      return true;
    }
    return false;
  }

  // ORDER METHODS
  createOrder(orderData) {
    const newOrder = {
      _id: this.nextOrderId++,
      ...orderData,
      createdAt: new Date(),
      status: 'pending'
    };
    this.orders.push(newOrder);

    // Update user's orders
    const user = this.findUser({ _id: orderData.userId });
    if (user) {
      if (!user.orders) user.orders = [];
      user.orders.push(newOrder._id);
    }

    return newOrder;
  }

  getUserOrders(userId) {
    return this.orders.filter(o => o.userId === userId);
  }

  findOrder(orderId) {
    return this.orders.find(o => o._id === orderId);
  }

  updateOrderStatus(orderId, status) {
    const order = this.findOrder(orderId);
    if (order) {
      order.status = status;
      order.updatedAt = new Date();
    }
    return order;
  }

  // REVIEW METHODS
  createReview(reviewData) {
    const newReview = {
      _id: this.nextReviewId++,
      ...reviewData,
      createdAt: new Date(),
      status: 'approved'
    };
    this.reviews.push(newReview);

    // Update product rating
    const product = this.findProduct(reviewData.productId);
    if (product) {
      const productReviews = this.reviews.filter(r => r.productId === reviewData.productId);
      product.rating = (productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length).toFixed(1);
      product.reviews = productReviews.length;
    }

    return newReview;
  }

  getProductReviews(productId) {
    return this.reviews.filter(r => r.productId === productId && r.status === 'approved');
  }

  // CONTACT METHODS
  createContact(contactData) {
    const newContact = {
      _id: this.nextContactId++,
      ...contactData,
      createdAt: new Date(),
      status: 'new'
    };
    this.contacts.push(newContact);
    return newContact;
  }

  getAllContacts() {
    return this.contacts;
  }
}

// Export singleton instance
export default new MemoryStore();
