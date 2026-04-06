import { Outlet } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import VoiceAssistant from '../../components/VoiceAssistant';

export default function FarmerLayout() {
  return (
    <div style={{ display: 'flex' }}>
      <Sidebar role="farmer" />
      <div className="main-content">
        <Outlet />
      </div>
      <VoiceAssistant role="farmer" />
    </div>
  );
}
