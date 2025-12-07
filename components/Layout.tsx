import React from 'react';
import { Car, User, LogOut, MapPin } from 'lucide-react';
import { UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  role: UserRole;
  onLogout: () => void;
  onNavigate: (view: string) => void;
  currentView: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, role, onLogout, onNavigate, currentView }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar / Navbar */}
      <aside className="w-full md:w-64 bg-slate-900 text-white flex-shrink-0">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <Car className="text-emerald-400" size={28} />
          <h1 className="text-xl font-bold tracking-tight">CabConnect</h1>
        </div>
        
        <nav className="p-4 space-y-2">
          {role === UserRole.ADMIN && (
            <>
               <button 
                onClick={() => onNavigate('admin-dashboard')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${currentView === 'admin-dashboard' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
              >
                <MapPin size={20} />
                <span>Overview & Map</span>
              </button>
            </>
          )}

          {role === UserRole.EMPLOYEE && (
            <button 
              onClick={() => onNavigate('employee-dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${currentView === 'employee-dashboard' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
            >
              <User size={20} />
              <span>My Dashboard</span>
            </button>
          )}
        </nav>

        <div className="p-4 mt-auto border-t border-slate-800">
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-950/30 transition-colors"
          >
            <LogOut size={20} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen">
        <div className="p-6 md:p-12 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};