import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Bell, 
  Database, 
  LogOut, 
  Menu,
  X,
  ChevronDown
} from 'lucide-react';
import { Club, View } from '../types';

interface LayoutProps {
  currentView: View;
  setCurrentView: (view: View) => void;
  children: React.ReactNode;
  clubs: Club[];
  currentClub: Club;
  onSwitchClub: (club: Club) => void;
}

const Layout: React.FC<LayoutProps> = ({ 
  currentView, 
  setCurrentView, 
  children,
  clubs,
  currentClub,
  onSwitchClub
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isClubMenuOpen, setIsClubMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'members', label: 'Members', icon: Users },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'schema', label: 'Architecture & SQL', icon: Database },
  ] as const;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`
          fixed inset-y-0 left-0 z-30 w-64 bg-emerald-900 text-white transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:inset-0
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-6 border-b border-emerald-800">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                <span className="text-emerald-900 font-bold text-lg">F</span>
              </div>
              <span className="text-xl font-bold tracking-tight">Fairway</span>
            </div>
            <button 
              className="lg:hidden text-emerald-100 hover:text-white"
              onClick={() => setIsSidebarOpen(false)}
            >
              <X size={24} />
            </button>
          </div>

          {/* Club Switcher */}
          <div className="p-4">
            <div className="relative">
              <button
                onClick={() => setIsClubMenuOpen(!isClubMenuOpen)}
                className="w-full flex items-center justify-between px-4 py-3 bg-emerald-800 rounded-lg hover:bg-emerald-700 transition-colors"
              >
                <div className="flex flex-col items-start overflow-hidden">
                  <span className="text-xs text-emerald-300 uppercase tracking-wider font-semibold">Current Club</span>
                  <span className="font-medium truncate w-full text-left">{currentClub.business_name}</span>
                </div>
                <ChevronDown size={16} className={`transform transition-transform ${isClubMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {isClubMenuOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-xl overflow-hidden z-20 text-gray-900">
                  {clubs.map(club => (
                    <button
                      key={club.id}
                      onClick={() => {
                        onSwitchClub(club);
                        setIsClubMenuOpen(false);
                      }}
                      className={`w-full text-left px-4 py-3 hover:bg-gray-100 transition-colors flex items-center justify-between ${currentClub.id === club.id ? 'bg-emerald-50 text-emerald-700' : ''}`}
                    >
                      <span>{club.business_name}</span>
                      {currentClub.id === club.id && <div className="w-2 h-2 rounded-full bg-emerald-500" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 space-y-2 mt-4">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentView(item.id);
                  setIsSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors
                  ${currentView === item.id 
                    ? 'bg-emerald-800 text-white shadow-sm' 
                    : 'text-emerald-100 hover:bg-emerald-800/50 hover:text-white'}
                `}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>

          {/* User Profile / Footer */}
          <div className="p-4 border-t border-emerald-800">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-emerald-700 flex items-center justify-center text-emerald-100 font-semibold">
                JD
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">John Doe</p>
                <p className="text-xs text-emerald-300">Super Admin</p>
              </div>
              <button className="text-emerald-300 hover:text-white">
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="bg-white shadow-sm lg:hidden flex items-center justify-between p-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-emerald-900 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">F</span>
            </div>
            <span className="text-xl font-bold text-emerald-900">Fairway</span>
          </div>
          <button onClick={() => setIsSidebarOpen(true)} className="text-gray-600">
            <Menu size={24} />
          </button>
        </header>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-auto p-4 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
