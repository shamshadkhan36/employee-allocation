
import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { EmployeeLogin } from './views/EmployeeLogin';
import { EmployeeDashboard } from './views/EmployeeDashboard';
import { AdminDashboard } from './views/AdminDashboard';
import { AdminLogin } from './views/AdminLogin';
import { AppState, UserRole, Employee } from './types';
import { Car, Shield, User } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    currentUser: null,
    role: UserRole.GUEST
  });
  
  const [view, setView] = useState('home');

  const handleLoginSuccess = (employee: Employee) => {
    setState({ currentUser: employee, role: UserRole.EMPLOYEE });
    setView('employee-dashboard');
  };

  const handleAdminAuthSuccess = () => {
    setState({ currentUser: null, role: UserRole.ADMIN });
    setView('admin-dashboard');
  };

  const handleLogout = () => {
    setState({ currentUser: null, role: UserRole.GUEST });
    setView('home');
  };

  const renderContent = () => {
    switch (view) {
      case 'employee-login':
        return <EmployeeLogin onSuccess={handleLoginSuccess} onCancel={() => setView('home')} />;
      case 'admin-login':
        return <AdminLogin onSuccess={handleAdminAuthSuccess} onCancel={() => setView('home')} />;
      case 'employee-dashboard':
        return state.currentUser ? <EmployeeDashboard currentUser={state.currentUser} /> : null;
      case 'admin-dashboard':
        return <AdminDashboard />;
      default:
        return (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8">
            <div className="p-6 bg-emerald-100 rounded-full animate-fade-in-up">
              <Car size={64} className="text-emerald-600" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight">
              Cab Allocation System
            </h1>
            <p className="text-lg text-slate-600 max-w-xl">
              Efficiently manage employee transport with live tracking and smart algorithmic grouping.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 mt-4">
              <button 
                onClick={() => setView('employee-login')}
                className="flex items-center gap-2 px-8 py-4 bg-emerald-600 text-white rounded-xl text-lg font-semibold hover:bg-emerald-700 transition-all shadow-lg hover:shadow-emerald-200 hover:-translate-y-1"
              >
                <User size={20} />
                Employee Login
              </button>
              <button 
                onClick={() => setView('admin-login')}
                className="flex items-center gap-2 px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-xl text-lg font-semibold hover:bg-slate-50 transition-all shadow-sm hover:shadow-md hover:-translate-y-1"
              >
                <Shield size={20} />
                Admin Portal
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {state.role !== UserRole.GUEST ? (
        <Layout 
          role={state.role} 
          onLogout={handleLogout} 
          onNavigate={setView}
          currentView={view}
        >
          {renderContent()}
        </Layout>
      ) : (
        <div className="min-h-screen flex flex-col">
           <header className="p-6 flex justify-between items-center max-w-7xl mx-auto w-full">
             <div className="flex items-center gap-2 text-slate-900 font-bold text-xl cursor-pointer" onClick={() => setView('home')}>
                <Car className="text-emerald-500" /> CabConnect
             </div>
           </header>
           <main className="flex-1 max-w-7xl mx-auto w-full p-6">
             {renderContent()}
           </main>
           <footer className="p-6 text-center text-slate-400 text-sm">
             CabConnect Demo &copy; {new Date().getFullYear()}
           </footer>
        </div>
      )}
    </div>
  );
};

export default App;
