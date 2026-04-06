import { Outlet } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import VoiceAssistant from '../../components/VoiceAssistant';

export default function ConsumerLayout() {
  return (
    <div style={{ display: 'flex' }}>
      <Sidebar role="consumer" />
      <div className="main-content">
        <Outlet />
      </div>
      <VoiceAssistant role="consumer" />
    </div>
  );
}
