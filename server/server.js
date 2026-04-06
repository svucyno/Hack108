const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] }
});

app.use(cors());
app.use(express.json());

// ==================== IN-MEMORY DATA STORES ====================
const users = [
  { id: 'farmer1', name: 'Ravi Kumar', role: 'farmer', phone: '9876543210', location: 'tirupati', verified: true, blocked: false, avatar: '🧑‍🌾' },
  { id: 'farmer2', name: 'Lakshmi Devi', role: 'farmer', phone: '9876543211', location: 'nellore', verified: false, blocked: false, avatar: '👩‍🌾' },
  { id: 'farmer3', name: 'Suresh Reddy', role: 'farmer', phone: '9876543212', location: 'guntur', verified: true, blocked: false, avatar: '🧑‍🌾' },
  { id: 'consumer1', name: 'Priya Sharma', role: 'consumer', phone: '9876543220', location: 'tirupati', blocked: false, avatar: '👩' },
  { id: 'consumer2', name: 'Anil Verma', role: 'consumer', phone: '9876543221', location: 'nellore', blocked: false, avatar: '👨' },
  { id: 'admin1', name: 'Admin User', role: 'admin', phone: '9876543200', blocked: false, avatar: '👨‍💼' },
  { id: 'delivery1', name: 'Venkat Rao', role: 'delivery', phone: '9876543230', vehicleType: 'bike', available: true, location: { lat: 13.6288, lng: 79.4192 }, blocked: false, avatar: '🚴' },
  { id: 'delivery2', name: 'Ramesh Babu', role: 'delivery', phone: '9876543231', vehicleType: 'auto', available: true, location: { lat: 14.4426, lng: 79.9865 }, blocked: false, avatar: '🛺' },
  { id: 'delivery3', name: 'Krishna Murthy', role: 'delivery', phone: '9876543232', vehicleType: 'tractor', available: true, location: { lat: 16.3067, lng: 80.4365 }, blocked: false, avatar: '🚜' },
  { id: 'delivery4', name: 'Sai Prakash', role: 'delivery', phone: '9876543233', vehicleType: 'lorry', available: true, location: { lat: 13.6288, lng: 79.4192 }, blocked: false, avatar: '🚛' },
];

const products = [
  { id: 'prod1', farmerId: 'farmer1', name: 'Tomato', category: 'vegetables', price: 18, marketPrice: 20, suggestedPrice: 19, unit: 'kg', stock: 500, weight: 1, location: 'tirupati', image: '🍅', rating: 4.5, reviews: [{ consumerId: 'consumer1', name: 'Priya', rating: 5, comment: 'Very fresh tomatoes!', date: '2026-04-01' }] },
  { id: 'prod2', farmerId: 'farmer1', name: 'Onion', category: 'vegetables', price: 22, marketPrice: 25, suggestedPrice: 23, unit: 'kg', stock: 300, weight: 1, location: 'tirupati', image: '🧅', rating: 4.2, reviews: [] },
  { id: 'prod3', farmerId: 'farmer1', name: 'Potato', category: 'vegetables', price: 13, marketPrice: 15, suggestedPrice: 14, unit: 'kg', stock: 400, weight: 1, location: 'tirupati', image: '🥔', rating: 4.0, reviews: [] },
  { id: 'prod4', farmerId: 'farmer2', name: 'Rice', category: 'grains', price: 45, marketPrice: 50, suggestedPrice: 47, unit: 'kg', stock: 1000, weight: 1, location: 'nellore', image: '🍚', rating: 4.8, reviews: [] },
  { id: 'prod5', farmerId: 'farmer3', name: 'Chilli', category: 'spices', price: 80, marketPrice: 90, suggestedPrice: 85, unit: 'kg', stock: 200, weight: 1, location: 'guntur', image: '🌶️', rating: 4.6, reviews: [] },
  { id: 'prod6', farmerId: 'farmer1', name: 'Banana', category: 'fruits', price: 30, marketPrice: 35, suggestedPrice: 32, unit: 'dozen', stock: 200, weight: 2, location: 'tirupati', image: '🍌', rating: 4.3, reviews: [] },
  { id: 'prod7', farmerId: 'farmer3', name: 'Mango', category: 'fruits', price: 60, marketPrice: 70, suggestedPrice: 65, unit: 'kg', stock: 150, weight: 1, location: 'guntur', image: '🥭', rating: 4.9, reviews: [] },
  { id: 'prod8', farmerId: 'farmer2', name: 'Coconut', category: 'fruits', price: 25, marketPrice: 30, suggestedPrice: 27, unit: 'piece', stock: 300, weight: 1.5, location: 'nellore', image: '🥥', rating: 4.1, reviews: [] },
];

let orders = [
  { id: 'order1', consumerId: 'consumer1', farmerId: 'farmer1', items: [{ productId: 'prod1', name: 'Tomato', quantity: 5, price: 18, image: '🍅' }], totalAmount: 90, totalWeight: 5, status: 'Delivered', paymentStatus: 'Paid', deliveryPartnerId: 'delivery1', vehicleType: 'bike', deliveryStatus: 'Delivered', location: 'tirupati', createdAt: '2026-04-01T10:00:00Z' },
];

let complaints = [
  { id: 'comp1', userId: 'consumer1', userName: 'Priya Sharma', subject: 'Late delivery', message: 'My order was delivered 2 hours late', status: 'pending', createdAt: '2026-04-02T14:00:00Z' },
];

const marketPrices = {
  tirupati: { tomato: 20, onion: 25, potato: 15, rice: 48, chilli: 85, banana: 35, mango: 70, coconut: 30 },
  nellore: { tomato: 18, onion: 22, potato: 13, rice: 45, chilli: 80, banana: 32, mango: 65, coconut: 28 },
  guntur: { tomato: 22, onion: 28, potato: 16, rice: 52, chilli: 90, banana: 38, mango: 75, coconut: 32 },
};

let nextOrderId = 2;
let nextProductId = 9;

// ==================== REST API ROUTES ====================

// Auth - Demo login
app.post('/api/auth/login', (req, res) => {
  const { userId } = req.body;
  const user = users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  if (user.blocked) return res.status(403).json({ error: 'User is blocked' });
  res.json({ user });
});

// Get all users
app.get('/api/users', (req, res) => {
  const { role } = req.query;
  if (role) return res.json(users.filter(u => u.role === role));
  res.json(users);
});

// Block/unblock user
app.put('/api/users/:id/block', (req, res) => {
  const user = users.find(u => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  user.blocked = !user.blocked;
  io.emit('user_blocked', { userId: user.id, blocked: user.blocked });
  res.json(user);
});

// Verify farmer
app.put('/api/users/:id/verify', (req, res) => {
  const user = users.find(u => u.id === req.params.id);
  if (!user || user.role !== 'farmer') return res.status(404).json({ error: 'Farmer not found' });
  user.verified = true;
  io.emit('farmer_verified', { farmerId: user.id, farmerName: user.name });
  res.json(user);
});

// Products
app.get('/api/products', (req, res) => {
  const { farmerId, location, category } = req.query;
  let result = [...products];
  if (farmerId) result = result.filter(p => p.farmerId === farmerId);
  if (location) result = result.filter(p => p.location === location.toLowerCase());
  if (category) result = result.filter(p => p.category === category);
  res.json(result);
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

app.post('/api/products', (req, res) => {
  const product = { id: `prod${nextProductId++}`, reviews: [], rating: 0, ...req.body };
  products.push(product);
  res.status(201).json(product);
});

app.put('/api/products/:id', (req, res) => {
  const idx = products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Product not found' });
  products[idx] = { ...products[idx], ...req.body };
  res.json(products[idx]);
});

app.delete('/api/products/:id', (req, res) => {
  const idx = products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Product not found' });
  products.splice(idx, 1);
  res.json({ success: true });
});

// Add review
app.post('/api/products/:id/review', (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const review = { ...req.body, date: new Date().toISOString().split('T')[0] };
  product.reviews.push(review);
  product.rating = product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length;
  res.json(product);
});

// Orders
app.get('/api/orders', (req, res) => {
  const { consumerId, farmerId, deliveryPartnerId } = req.query;
  let result = [...orders];
  if (consumerId) result = result.filter(o => o.consumerId === consumerId);
  if (farmerId) result = result.filter(o => o.farmerId === farmerId);
  if (deliveryPartnerId) result = result.filter(o => o.deliveryPartnerId === deliveryPartnerId);
  res.json(result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

app.post('/api/orders', (req, res) => {
  const order = {
    id: `order${nextOrderId++}`,
    status: 'Pending',
    paymentStatus: 'Pending',
    deliveryStatus: 'Pending',
    deliveryPartnerId: null,
    vehicleType: null,
    createdAt: new Date().toISOString(),
    ...req.body,
  };
  // Calculate total weight
  order.totalWeight = order.items.reduce((sum, item) => {
    const product = products.find(p => p.id === item.productId);
    return sum + (product ? product.weight * item.quantity : item.quantity);
  }, 0);
  // Determine vehicle type
  if (order.totalWeight <= 50) order.vehicleType = 'bike';
  else if (order.totalWeight <= 200) order.vehicleType = 'auto';
  else if (order.totalWeight <= 1000) order.vehicleType = 'tractor';
  else order.vehicleType = 'lorry';

  orders.push(order);
  // Emit new order to farmer
  io.emit('new_order', order);
  res.status(201).json(order);
});

// Update order status (farmer accept/reject)
app.put('/api/orders/:id/status', (req, res) => {
  const order = orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  order.status = req.body.status;
  if (req.body.status === 'Accepted') {
    // Auto-assign delivery partner
    const partner = users.find(u => u.role === 'delivery' && u.vehicleType === order.vehicleType && u.available && !u.blocked);
    if (partner) {
      order.deliveryPartnerId = partner.id;
      partner.available = false;
      io.emit('assign_delivery', { orderId: order.id, partner: { id: partner.id, name: partner.name, phone: partner.phone, vehicleType: partner.vehicleType, avatar: partner.avatar } });
    }
    io.emit('order_accepted', order);
  }
  res.json(order);
});

// Update delivery status
app.put('/api/orders/:id/delivery', (req, res) => {
  const order = orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  order.deliveryStatus = req.body.deliveryStatus;
  if (req.body.deliveryStatus === 'Delivered') {
    order.status = 'Completed';
    const partner = users.find(u => u.id === order.deliveryPartnerId);
    if (partner) partner.available = true;
  }
  io.emit('delivery_update', { orderId: order.id, deliveryStatus: order.deliveryStatus, status: order.status });
  io.emit('order_status_update', { orderId: order.id, deliveryStatus: order.deliveryStatus });
  res.json(order);
});

// Smart Pricing
app.post('/api/get-local-price', (req, res) => {
  const { crop, location } = req.body;
  const loc = (location || '').toLowerCase();
  const cropName = (crop || '').toLowerCase();
  if (marketPrices[loc] && marketPrices[loc][cropName] !== undefined) {
    const mp = marketPrices[loc][cropName];
    res.json({ marketPrice: mp, suggestedPrice: mp });
  } else {
    res.json({ marketPrice: null, suggestedPrice: null, message: 'No data for this crop/location' });
  }
});

// Get market prices for admin analytics
app.get('/api/market-prices', (req, res) => {
  res.json(marketPrices);
});

// Razorpay - Create Order (Demo mode)
app.post('/api/create-order', (req, res) => {
  const { amount } = req.body;
  const orderId = 'order_' + crypto.randomBytes(8).toString('hex');
  res.json({
    id: orderId,
    amount: amount * 100, // Convert to paise
    currency: 'INR',
  });
});

// Razorpay - Verify Payment (Demo mode)
app.post('/api/verify-payment', (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;
  // In demo mode, always verify successfully
  const order = orders.find(o => o.id === orderId);
  if (order) {
    order.paymentStatus = 'Paid';
    order.status = 'Paid';
    io.emit('payment_success', { orderId: order.id });
  }
  res.json({ verified: true, message: 'Payment verified successfully' });
});

// Complaints
app.get('/api/complaints', (req, res) => res.json(complaints));
app.post('/api/complaints', (req, res) => {
  const complaint = { id: `comp${complaints.length + 1}`, status: 'pending', createdAt: new Date().toISOString(), ...req.body };
  complaints.push(complaint);
  res.status(201).json(complaint);
});
app.put('/api/complaints/:id', (req, res) => {
  const c = complaints.find(c => c.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Not found' });
  c.status = req.body.status || c.status;
  res.json(c);
});

// Analytics
app.get('/api/analytics/farmer/:id', (req, res) => {
  const farmerOrders = orders.filter(o => o.farmerId === req.params.id);
  const totalEarnings = farmerOrders.filter(o => o.paymentStatus === 'Paid').reduce((sum, o) => sum + o.totalAmount, 0);
  const totalOrders = farmerOrders.length;
  const completedOrders = farmerOrders.filter(o => o.status === 'Completed').length;
  const pendingOrders = farmerOrders.filter(o => o.status === 'Pending').length;
  res.json({ totalEarnings, totalOrders, completedOrders, pendingOrders });
});

// ==================== SOCKET.IO ====================
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('join_room', (room) => {
    socket.join(room);
    console.log(`Socket ${socket.id} joined room: ${room}`);
  });

  socket.on('location_update', (data) => {
    io.emit('location_update', data);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// ==================== START SERVER ====================
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 FarmConnect server running on http://localhost:${PORT}`);
});
