import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import LoginPage from './pages/auth/LoginPage';
import FarmerLayout from './pages/farmer/FarmerLayout';
import FarmerDashboard from './pages/farmer/FarmerDashboard';
import FarmerProducts from './pages/farmer/FarmerProducts';
import FarmerAddProduct from './pages/farmer/FarmerAddProduct';
import FarmerOrders from './pages/farmer/FarmerOrders';
import FarmerAnalytics from './pages/farmer/FarmerAnalytics';
import FarmerReviews from './pages/farmer/FarmerReviews';
import ConsumerLayout from './pages/consumer/ConsumerLayout';
import ConsumerDashboard from './pages/consumer/ConsumerDashboard';
import ConsumerProducts from './pages/consumer/ConsumerProducts';
import ConsumerCart from './pages/consumer/ConsumerCart';
import ConsumerOrders from './pages/consumer/ConsumerOrders';
import ConsumerTracking from './pages/consumer/ConsumerTracking';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminVerify from './pages/admin/AdminVerify';
import AdminOrders from './pages/admin/AdminOrders';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminComplaints from './pages/admin/AdminComplaints';
import DeliveryLayout from './pages/delivery/DeliveryLayout';
import DeliveryDashboard from './pages/delivery/DeliveryDashboard';
import DeliveryOrders from './pages/delivery/DeliveryOrders';

function ProtectedRoute({ children, allowedRoles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />

      {/* Farmer Routes */}
      <Route path="/farmer" element={<ProtectedRoute allowedRoles={['farmer']}><FarmerLayout /></ProtectedRoute>}>
        <Route index element={<FarmerDashboard />} />
        <Route path="products" element={<FarmerProducts />} />
        <Route path="add-product" element={<FarmerAddProduct />} />
        <Route path="orders" element={<FarmerOrders />} />
        <Route path="analytics" element={<FarmerAnalytics />} />
        <Route path="reviews" element={<FarmerReviews />} />
      </Route>

      {/* Consumer Routes */}
      <Route path="/consumer" element={<ProtectedRoute allowedRoles={['consumer']}><ConsumerLayout /></ProtectedRoute>}>
        <Route index element={<ConsumerDashboard />} />
        <Route path="products" element={<ConsumerProducts />} />
        <Route path="cart" element={<ConsumerCart />} />
        <Route path="orders" element={<ConsumerOrders />} />
        <Route path="tracking/:orderId" element={<ConsumerTracking />} />
      </Route>

      {/* Admin Routes */}
      <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="verify" element={<AdminVerify />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="complaints" element={<AdminComplaints />} />
      </Route>

      {/* Delivery Partner Routes */}
      <Route path="/delivery" element={<ProtectedRoute allowedRoles={['delivery']}><DeliveryLayout /></ProtectedRoute>}>
        <Route index element={<DeliveryDashboard />} />
        <Route path="orders" element={<DeliveryOrders />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
