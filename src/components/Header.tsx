import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface HeaderProps {
  showAuth?: boolean;
}

export function Header({ showAuth = false }: HeaderProps) {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 h-14">
      <div className="max-w-full px-6 h-full flex items-center justify-between">
        {/* Logo */}
        <div
          className="flex items-center space-x-2 cursor-pointer"
          onClick={() => navigate('/')}
        >
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-base">M</span>
          </div>
          <span className="text-base font-semibold text-gray-900">MeetInsight</span>
        </div>

        {/* Public nav links (landing / login pages) */}
        {!showAuth && (
          <nav className="hidden md:flex items-center space-x-8">
            {['Features', 'Pricing', 'Resources', 'Enterprise'].map((label) => (
              <a key={label} href="#" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                {label}
              </a>
            ))}
          </nav>
        )}

        {/* Right side */}
        <div className="flex items-center space-x-3">
          {showAuth && user ? (
            <>
              <span className="text-sm text-gray-600 hidden sm:block">{user.email}</span>
              <button
                onClick={handleSignOut}
                className="flex items-center space-x-1.5 px-4 py-1.5 border border-gray-300 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors font-medium"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </>
          ) : !user ? (
            <>
              <button
                onClick={() => navigate('/login')}
                className="text-sm text-gray-700 hover:text-gray-900 font-medium"
              >
                Log In
              </button>
              <button
                onClick={() => navigate('/login')}
                className="px-4 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Request Demo
              </button>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}
