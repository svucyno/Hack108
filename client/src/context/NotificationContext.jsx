import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useSocket } from './SocketContext';
import toast from 'react-hot-toast';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const socket = useSocket();

  const addNotification = useCallback((notification) => {
    const n = { id: Date.now(), time: new Date().toLocaleTimeString(), read: false, ...notification };
    setNotifications(prev => [n, ...prev]);
    toast(notification.message, { icon: notification.icon || '🔔' });
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    if (!socket) return;

    socket.on('new_order', (order) => {
      addNotification({ message: `New order #${order.id} received!`, icon: '🛒', type: 'order' });
    });
    socket.on('order_accepted', (order) => {
      addNotification({ message: `Order #${order.id} accepted by farmer!`, icon: '✅', type: 'order' });
    });
    socket.on('assign_delivery', (data) => {
      addNotification({ message: `Delivery partner ${data.partner.name} assigned!`, icon: '🚚', type: 'delivery' });
    });
    socket.on('delivery_update', (data) => {
      addNotification({ message: `Order #${data.orderId}: ${data.deliveryStatus}`, icon: '📦', type: 'delivery' });
    });
    socket.on('farmer_verified', (data) => {
      addNotification({ message: `Farmer ${data.farmerName} has been verified!`, icon: '✅', type: 'admin' });
    });
    socket.on('user_blocked', (data) => {
      addNotification({ message: `User action: ${data.blocked ? 'blocked' : 'unblocked'}`, icon: '🚫', type: 'admin' });
    });
    socket.on('payment_success', (data) => {
      addNotification({ message: `Payment received for order #${data.orderId}!`, icon: '💰', type: 'payment' });
    });
    socket.on('order_status_update', (data) => {
      addNotification({ message: `Order #${data.orderId}: ${data.deliveryStatus}`, icon: '📋', type: 'delivery' });
    });

    return () => {
      socket.off('new_order');
      socket.off('order_accepted');
      socket.off('assign_delivery');
      socket.off('delivery_update');
      socket.off('farmer_verified');
      socket.off('user_blocked');
      socket.off('payment_success');
      socket.off('order_status_update');
    };
  }, [socket, addNotification]);

  return (
    <NotificationContext.Provider value={{ notifications, addNotification, markAllRead, unreadCount }}>
      {children}
    </NotificationContext.Provider>
  );
}

export const useNotifications = () => useContext(NotificationContext);
