
import React, { useState, useEffect } from 'react';
import { Employee, Cab } from '../types';
import { getEmployees, getCabs, saveCabs, clearCabs, bulkUpdateEmployees, seedDatabase } from '../services/storage';
import { allocateCabs } from '../services/algorithm';
import { exportAllocationToExcel } from '../services/excelService';
import { generateMockData } from '../services/geminiService';
import { MapVisualization } from '../components/Visualization';
import { AdminEmployeeManager } from './AdminEmployeeManager';
import { Download, Zap, Trash2, Database, Loader2, Users, MapPin } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'employees'>('overview');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [cabs, setCabs] = useState<Cab[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  const loadData = () => {
    setEmployees(getEmployees());
    setCabs(getCabs());
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000); // Auto-refresh for live locations
    return () => clearInterval(interval);
  }, [activeTab]); // Refresh when switching tabs too

  const handleAllocate = () => {
    setLoading(true);
    setTimeout(() => {
      const { cabs: newCabs, updatedEmployees } = allocateCabs(employees);
      saveCabs(newCabs);
      bulkUpdateEmployees(updatedEmployees);
      loadData();
      setLoading(false);
    }, 800);
  };

  const handleClear = () => {
    if (confirm("Are you sure? This will clear all cab assignments.")) {
      clearCabs();
      loadData();
    }
  };

  const handleGenerateData = async () => {
    setGenerating(true);
    const mockEmployees = await generateMockData(15);
    seedDatabase(mockEmployees);
    loadData();
    setGenerating(false);
  };

  const handleExport = () => {
    exportAllocationToExcel(cabs, employees);
  };

  const unassignedCount = employees.filter(e => !e.assignedCabId).length;
  const activeEmployees = employees.filter(e => e.location !== null).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
           <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
           <p className="text-slate-500">Manage fleet and workforce</p>
        </div>
        
        {/* Navigation Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-lg">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'overview' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <MapPin size={16} /> Overview
          </button>
          <button 
            onClick={() => setActiveTab('employees')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'employees' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Users size={16} /> Employee Management
          </button>
        </div>

        {activeTab === 'overview' && (
          <div className="flex gap-2">
            <button 
              onClick={handleGenerateData}
              disabled={generating}
              className="flex items-center gap-2 px-3 py-2 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg hover:bg-indigo-100 text-sm font-medium disabled:opacity-50"
            >
              {generating ? <Loader2 className="animate-spin" size={16}/> : <Database size={16} />}
              Load Mock Data
            </button>
            <button 
              onClick={handleExport}
              disabled={cabs.length === 0}
              className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 text-sm font-medium disabled:opacity-50"
            >
              <Download size={16} />
              Excel
            </button>
          </div>
        )}
      </div>

      {activeTab === 'employees' ? (
        <AdminEmployeeManager />
      ) : (
        <>
          {/* Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <p className="text-slate-500 text-sm">Total Employees</p>
              <p className="text-2xl font-bold text-slate-800">{employees.length}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <p className="text-slate-500 text-sm">Active Locations</p>
              <p className="text-2xl font-bold text-emerald-600">{activeEmployees}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <p className="text-slate-500 text-sm">Unassigned</p>
              <p className="text-2xl font-bold text-red-500">{unassignedCount}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <p className="text-slate-500 text-sm">Cabs Deployed</p>
              <p className="text-2xl font-bold text-blue-600">{cabs.length}</p>
            </div>
          </div>

          {/* Main Action Area */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Controls & List */}
            <div className="lg:col-span-1 space-y-6">
              {/* Actions */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-semibold text-slate-800 mb-4">Allocation Actions</h3>
                <div className="space-y-3">
                  <button 
                    onClick={handleAllocate}
                    disabled={loading || unassignedCount === 0 || activeEmployees === 0}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    {loading ? <Loader2 className="animate-spin"/> : <Zap size={18} />}
                    Run Allocation Algorithm
                  </button>
                  <button 
                    onClick={handleClear}
                    disabled={cabs.length === 0}
                    className="w-full py-3 border border-red-200 text-red-600 hover:bg-red-50 rounded-lg font-medium flex justify-center items-center gap-2 transition-all disabled:opacity-50"
                  >
                    <Trash2 size={18} />
                    Reset Assignments
                  </button>
                </div>
                <p className="text-xs text-slate-400 mt-4 text-center">
                  Algorithm: 4 Pax/Cab, 10km Radius (Haversine)
                </p>
              </div>

              {/* Cab List Summary */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col max-h-[400px]">
                <div className="p-4 border-b border-slate-100 bg-slate-50">
                  <h3 className="font-semibold text-slate-800">Generated Cabs</h3>
                </div>
                <div className="overflow-y-auto flex-1 p-2">
                  {cabs.length === 0 ? (
                    <p className="text-slate-400 text-center py-8 text-sm">No cabs allocated yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {cabs.map(cab => (
                        <div key={cab.id} className="p-3 border border-slate-100 rounded bg-slate-50/50">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-mono font-bold text-slate-700 text-sm">{cab.numberPlate}</span>
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{cab.assignedEmployeeIds.length} Pax</span>
                          </div>
                          <div className="text-xs text-slate-500">
                            {cab.assignedEmployeeIds.map(id => employees.find(e => e.id === id)?.name).join(', ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Map & Details */}
            <div className="lg:col-span-2 space-y-6">
              <MapVisualization employees={employees} cabs={cabs} />
              
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center gap-2">
                  <Users size={18} className="text-slate-400" />
                  <h3 className="font-semibold text-slate-800">Employee List</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">Name</th>
                        <th className="px-4 py-3 font-medium">Shift</th>
                        <th className="px-4 py-3 font-medium">Location</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {employees.map(emp => (
                        <tr key={emp.id} className="hover:bg-slate-50/50">
                          <td className="px-4 py-3 font-medium text-slate-800">{emp.name}</td>
                          <td className="px-4 py-3 text-slate-500">{emp.shiftTime}</td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-500">
                            {emp.location ? `${emp.location.lat.toFixed(4)}, ${emp.location.lng.toFixed(4)}` : 'N/A'}
                          </td>
                          <td className="px-4 py-3">
                            {emp.assignedCabId ? (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                                Allocated
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                Pending
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                      {employees.length === 0 && (
                        <tr>
                          <td colSpan={4} className="text-center py-6 text-slate-400">
                            No employees. Go to Employee Management to add staff.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
