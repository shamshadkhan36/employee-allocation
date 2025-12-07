
import React, { useState } from 'react';
import { Employee } from '../types';
import { authenticateEmployee } from '../services/storage';
import { User, Lock, Mail, Chrome, AlertCircle } from 'lucide-react';

interface LoginProps {
  onSuccess: (emp: Employee) => void;
  onCancel: () => void;
}

export const EmployeeLogin: React.FC<LoginProps> = ({ onSuccess, onCancel }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleCredentialsLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate network delay
    setTimeout(() => {
      const emp = authenticateEmployee(email, password);
      if (emp) {
        onSuccess(emp);
      } else {
        setError('Invalid credentials. Please contact your admin.');
        setIsLoading(false);
      }
    }, 600);
  };

  const handleGoogleLogin = () => {
    // Simulation of Google Auth Flow
    const simulatedEmail = prompt("Simulating Google Auth.\nEnter your work email (e.g. emp0@example.com) to check if it's registered:", "emp0@example.com");
    
    if (simulatedEmail) {
      setIsLoading(true);
      setTimeout(() => {
        // We only check if email exists for Google Auth simulation
        const emp = authenticateEmployee(simulatedEmail); 
        if (emp) {
          onSuccess(emp);
        } else {
          setError('Google Account not found in organization. Ask Admin to add you.');
          setIsLoading(false);
        }
      }, 1000);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center pt-8 px-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-slate-900">Employee Sign In</h2>
          <p className="text-slate-500 text-sm mt-1">Access your shift & cab details</p>
        </div>

        {error && (
           <div className="mb-4 flex items-center gap-2 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
               <AlertCircle size={16} />
               <span>{error}</span>
           </div>
        )}

        {/* Google Login Simulation */}
        <button 
          type="button"
          onClick={handleGoogleLogin}
          className="w-full flex items-center justify-center gap-3 py-2.5 border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors mb-6 font-medium text-slate-700"
        >
          <Chrome size={20} className="text-blue-500" />
          Sign in with Google
        </button>

        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-slate-400">Or continue with email</span>
          </div>
        </div>

        <form onSubmit={handleCredentialsLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Work Email</label>
            <div className="relative group">
              <Mail className="absolute left-3 top-3 text-slate-400 group-focus-within:text-emerald-600 transition-colors" size={18} />
              <input 
                required
                type="email" 
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
            <div className="relative group">
              <Lock className="absolute left-3 top-3 text-slate-400 group-focus-within:text-emerald-600 transition-colors" size={18} />
              <input 
                required
                type="password" 
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
              />
            </div>
          </div>

          <div className="pt-2">
            <button 
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 font-medium shadow-lg shadow-emerald-200/50 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <button onClick={onCancel} className="text-sm text-slate-400 hover:text-slate-600">
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};
