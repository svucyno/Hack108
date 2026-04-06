import { Outlet } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import VoiceAssistant from '../../components/VoiceAssistant';

export default function AdminLayout() {
  return (
    <div style={{ display: 'flex' }}>
      <Sidebar role="admin" />
      <div className="main-content">
        <Outlet />
      </div>
      <VoiceAssistant role="admin" />
    </div>
  );
}
