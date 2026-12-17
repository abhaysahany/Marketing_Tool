import { useState } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import './AppLayout.css';

export default function AppLayout({ children, fullBleed = false }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <Header onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />
      <div className="app-body">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          completedSteps={1}
        />
        <main className={`app-main ${fullBleed ? 'full-bleed' : ''}`}>{children}</main>
      </div>
    </div>
  );
}
