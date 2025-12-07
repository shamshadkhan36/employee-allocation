import React, { useState, useEffect } from 'react';
import { Employee } from '../types';
import { updateEmployeeLocation, getEmployees } from '../services/storage';
import { MapPin, RefreshCw, CheckCircle, XCircle } from 'lucide-react';

interface Props {
  currentUser: Employee;
}

export const EmployeeDashboard: React.FC<Props> = ({ currentUser }) => {
  const [isSharing, setIsSharing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string | null>(null);
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(currentUser.location);
  const [assignedCab, setAssignedCab] = useState<string | null>(currentUser.assignedCabId || null);

  // Poll for cab assignment changes
  useEffect(() => {
    const interval = setInterval(() => {
      const freshData = getEmployees().find(e => e.id === currentUser.id);
      if (freshData && freshData.assignedCabId !== assignedCab) {
        setAssignedCab(freshData.assignedCabId || null);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [currentUser.id, assignedCab]);

  // Location tracking logic
  useEffect(() => {
    let watchId: number;

    if (isSharing) {
      if ('geolocation' in navigator) {
        watchId = navigator.geolocation.watchPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            setLocation({ lat: latitude, lng: longitude });
            setLastUpdate(new Date().toLocaleTimeString());
            updateEmployeeLocation(currentUser.id, latitude, longitude);
          },
          (error) => {
            console.error("Error getting location", error);
            alert("Could not access location. Please enable permissions.");
            setIsSharing(false);
          },
          { enableHighAccuracy: true, timeout: 20000, maximumAge: 1000 }
        );
      } else {
        alert("Geolocation not supported");
      }
    }

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, [isSharing, currentUser.id]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Welcome, {currentUser.name}</h2>
            <p className="text-slate-500">{currentUser.email}</p>
          </div>
          <div className="px-3 py-1 bg-slate-100 rounded-full text-xs font-medium text-slate-600">
            {currentUser.shiftTime}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Location Status Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <MapPin size={20} className="text-emerald-500" />
              Live Location
            </h3>
            {isSharing && (
               <span className="flex h-3 w-3 relative">
                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                 <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
               </span>
            )}
          </div>
          
          <div className="bg-slate-50 rounded-lg p-4 mb-6">
             <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-500">Status</span>
                <span className={`font-medium ${isSharing ? 'text-emerald-600' : 'text-slate-400'}`}>
                  {isSharing ? 'Sharing Active' : 'Not Sharing'}
                </span>
             </div>
             <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-500">Latitude</span>
                <span className="font-mono text-slate-700">{location?.lat.toFixed(6) || '--'}</span>
             </div>
             <div className="flex justify-between text-sm">
                <span className="text-slate-500">Longitude</span>
                <span className="font-mono text-slate-700">{location?.lng.toFixed(6) || '--'}</span>
             </div>
          </div>

          <button
            onClick={() => setIsSharing(!isSharing)}
            className={`w-full py-3 rounded-lg font-medium transition-all ${
              isSharing 
                ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200' 
                : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-200'
            }`}
          >
            {isSharing ? 'Stop Sharing Location' : 'Start Sharing Location'}
          </button>
          
          {lastUpdate && (
            <p className="text-xs text-center text-slate-400 mt-3 flex items-center justify-center gap-1">
              <RefreshCw size={12} />
              Last updated: {lastUpdate}
            </p>
          )}
        </div>

        {/* Cab Allocation Status */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
           <h3 className="text-lg font-semibold text-slate-800 mb-4">Allocation Status</h3>
           
           {assignedCab ? (
             <div className="flex flex-col items-center justify-center h-48 text-center space-y-3">
               <CheckCircle size={48} className="text-emerald-500" />
               <div>
                 <p className="text-lg font-medium text-slate-900">Assigned!</p>
                 <p className="text-slate-500">Your Cab ID is <span className="font-mono font-bold text-slate-800">#{assignedCab}</span></p>
               </div>
             </div>
           ) : (
             <div className="flex flex-col items-center justify-center h-48 text-center space-y-3">
               <XCircle size={48} className="text-slate-300" />
               <div>
                 <p className="text-lg font-medium text-slate-900">Pending</p>
                 <p className="text-slate-500 text-sm">Waiting for admin allocation.<br/>Ensure your location is on.</p>
               </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};