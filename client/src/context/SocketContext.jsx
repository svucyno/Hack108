import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    const s = io('http://localhost:5000', { transports: ['websocket', 'polling'] });
    setSocket(s);
    s.on('connect', () => console.log('Socket connected:', s.id));
    if (user) {
      s.emit('join_room', user.role);
      s.emit('join_room', user.id);
    }
    return () => s.disconnect();
  }, [user]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
