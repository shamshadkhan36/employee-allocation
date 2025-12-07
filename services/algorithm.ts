import { Employee, Cab, Coordinates } from '../types';
import { v4 as uuidv4 } from 'uuid'; // We will use a simple random string generator since no real uuid package

// Simple ID generator to replace uuid for this demo environment
const generateId = () => Math.random().toString(36).substring(2, 9);

// Haversine Formula to calculate distance between two points in km
export const calculateDistance = (coord1: Coordinates, coord2: Coordinates): number => {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(coord2.lat - coord1.lat);
  const dLon = deg2rad(coord2.lng - coord1.lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(coord1.lat)) * Math.cos(deg2rad(coord2.lat)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};

const deg2rad = (deg: number): number => {
  return deg * (Math.PI / 180);
};

// The Allocation Algorithm
export const allocateCabs = (employees: Employee[], maxCapacity: number = 4, maxRadiusKm: number = 10): { cabs: Cab[], updatedEmployees: Employee[] } => {
  // 1. Filter only employees with location and NO assigned cab
  let unassigned = employees.filter(e => e.location !== null && !e.assignedCabId);
  
  // Clone to avoid mutation during process
  let pool = [...unassigned];
  const newCabs: Cab[] = [];
  const processedEmployeeIds = new Set<string>();

  let cabCounter = 1;

  while (pool.length > 0) {
    // Pick the first employee as the "Anchor"
    const anchor = pool[0];
    
    // Find all potential candidates sorted by distance to anchor
    const candidates = pool.slice(1)
      .map(candidate => ({
        employee: candidate,
        distance: calculateDistance(anchor.location!, candidate.location!)
      }))
      .filter(item => item.distance <= maxRadiusKm)
      .sort((a, b) => a.distance - b.distance); // Closest first

    // Select up to (maxCapacity - 1) closest colleagues
    const selectedGroup = [anchor, ...candidates.slice(0, maxCapacity - 1).map(c => c.employee)];

    // Create a Cab
    const cabId = `cab-${generateId()}`;
    const newCab: Cab = {
      id: cabId,
      numberPlate: `CAB-${1000 + cabCounter}`,
      capacity: maxCapacity,
      assignedEmployeeIds: selectedGroup.map(e => e.id),
      createdAt: new Date().toISOString()
    };
    newCabs.push(newCab);
    cabCounter++;

    // Remove selected from pool
    const selectedIds = new Set(selectedGroup.map(e => e.id));
    pool = pool.filter(e => !selectedIds.has(e.id));
    
    // Track processed
    selectedGroup.forEach(e => processedEmployeeIds.add(e.id));
  }

  // Update employees with new cab assignments
  const updatedEmployees = employees.map(e => {
    if (processedEmployeeIds.has(e.id)) {
      const cab = newCabs.find(c => c.assignedEmployeeIds.includes(e.id));
      return { ...e, assignedCabId: cab ? cab.id : e.assignedCabId };
    }
    return e;
  });

  return { cabs: newCabs, updatedEmployees };
};