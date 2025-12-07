
export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  shiftTime: string;
  password?: string; // Optional for legacy data, required for new
  location: Coordinates | null;
  lastUpdated: string; // ISO Date string
  assignedCabId?: string | null;
}

export interface Cab {
  id: string;
  driverName?: string;
  numberPlate: string;
  capacity: number;
  assignedEmployeeIds: string[];
  createdAt: string;
}

export enum UserRole {
  ADMIN = 'ADMIN',
  EMPLOYEE = 'EMPLOYEE',
  GUEST = 'GUEST'
}

export interface AppState {
  currentUser: Employee | null; // If null, user is guest or admin
  role: UserRole;
}

export const SHIFT_TIMES = [
  "06:00 AM - 03:00 PM",
  "02:00 PM - 11:00 PM",
  "10:00 PM - 07:00 AM"
];
