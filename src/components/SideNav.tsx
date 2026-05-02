import { useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Archive, Settings, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: Archive, label: 'Archive', path: '/archive' },
  { icon: Settings, label: 'Settings', path: '/settings' },
  { icon: ShieldCheck, label: 'Admin', path: '/admin' },
];

export function SideNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const initial = user?.email?.[0]?.toUpperCase() ?? 'M';

  return (
    <nav className="w-56 bg-white border-r border-gray-200 min-h-screen flex flex-col">
      {/* Logo area */}
      <div className="flex items-center space-x-2 px-4 py-4 border-b border-gray-100">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-base">M</span>
        </div>
        <span className="text-base font-semibold text-gray-900">MeetInsight</span>
      </div>

      {/* Nav items */}
      <div className="flex-1 px-2 py-4 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname.startsWith(item.path);

          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon
                className={`w-4.5 h-4.5 flex-shrink-0 ${isActive ? 'text-blue-600' : 'text-gray-400'}`}
                style={{ width: '18px', height: '18px' }}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Bottom user info */}
      <div className="border-t border-gray-100 px-4 py-3">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-semibold text-blue-700">{initial}</span>
          </div>
          <span className="text-xs text-gray-500 truncate">{user?.email}</span>
        </div>
      </div>
    </nav>
  );
}
