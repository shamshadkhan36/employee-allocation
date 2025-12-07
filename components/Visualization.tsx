import React from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceDot } from 'recharts';
import { Employee, Cab } from '../types';

interface MapVisProps {
  employees: Employee[];
  cabs: Cab[];
}

export const MapVisualization: React.FC<MapVisProps> = ({ employees, cabs }) => {
  // We need to normalize coordinates to fit on a chart. 
  // We'll treat the average Lat/Lng as (0,0) or simply plot raw lat/lng if they are close.
  // For visualization, we map: X = Longitude, Y = Latitude.
  
  const data = employees.filter(e => e.location).map(e => ({
    x: e.location!.lng,
    y: e.location!.lat,
    z: 1, // weight
    name: e.name,
    status: e.assignedCabId ? 'Assigned' : 'Unassigned',
    cab: e.assignedCabId ? cabs.find(c => c.id === e.assignedCabId)?.numberPlate : 'None'
  }));

  // Simple color coding
  const COLORS = {
    Assigned: '#10b981', // Emerald 500
    Unassigned: '#ef4444', // Red 500
  };

  if (data.length === 0) {
    return (
      <div className="h-96 w-full bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 border-2 border-dashed border-slate-300">
        No location data available
      </div>
    );
  }

  // Calculate domain to center the chart
  const xValues = data.map(d => d.x);
  const yValues = data.map(d => d.y);
  const minX = Math.min(...xValues);
  const maxX = Math.max(...xValues);
  const minY = Math.min(...yValues);
  const maxY = Math.max(...yValues);
  
  const paddingX = (maxX - minX) * 0.1 || 0.01;
  const paddingY = (maxY - minY) * 0.1 || 0.01;

  return (
    <div className="h-[500px] w-full bg-white rounded-xl shadow-sm border border-slate-200 p-4">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">Live Location Map</h3>
      <ResponsiveContainer width="100%" height="90%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis 
            type="number" 
            dataKey="x" 
            name="Longitude" 
            domain={[minX - paddingX, maxX + paddingX]} 
            tick={{fontSize: 10}}
            tickFormatter={(val) => val.toFixed(3)}
          />
          <YAxis 
            type="number" 
            dataKey="y" 
            name="Latitude" 
            domain={[minY - paddingY, maxY + paddingY]}
            tick={{fontSize: 10}}
            tickFormatter={(val) => val.toFixed(3)}
          />
          <Tooltip 
            cursor={{ strokeDasharray: '3 3' }}
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const d = payload[0].payload;
                return (
                  <div className="bg-white p-3 shadow-lg rounded border border-slate-100 text-sm">
                    <p className="font-bold">{d.name}</p>
                    <p>Status: <span style={{color: d.status === 'Assigned' ? '#10b981' : '#ef4444'}}>{d.status}</span></p>
                    {d.status === 'Assigned' && <p>Cab: {d.cab}</p>}
                    <p className="text-xs text-slate-500 mt-1">{d.y.toFixed(4)}, {d.x.toFixed(4)}</p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Scatter name="Employees" data={data} fill="#8884d8">
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.status === 'Assigned' ? COLORS.Assigned : COLORS.Unassigned} />
            ))}
          </Scatter>
          
          {/* Reference point for visual context if needed */}
          <ReferenceDot x={(minX + maxX)/2} y={(minY + maxY)/2} r={3} fill="#94a3b8" stroke="none" />
          
        </ScatterChart>
      </ResponsiveContainer>
      <div className="flex justify-center gap-6 text-sm mt-2">
         <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span>Unassigned</span>
         </div>
         <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
            <span>Allocated</span>
         </div>
      </div>
    </div>
  );
};