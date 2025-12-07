
import { Employee, Cab } from '../types';

const STORAGE_KEYS = {
  EMPLOYEES: 'cabconnect_employees',
  CABS: 'cabconnect_cabs',
  ADMIN_AUTH: 'cabconnect_admin_auth'
};

// --- Employee Services ---

export const getEmployees = (): Employee[] => {
  const data = localStorage.getItem(STORAGE_KEYS.EMPLOYEES);
  return data ? JSON.parse(data) : [];
};

export const saveEmployee = (employee: Employee): void => {
  const employees = getEmployees();
  const existingIndex = employees.findIndex(e => e.id === employee.id);
  
  if (existingIndex >= 0) {
    // Preserve existing password if not updated
    const existing = employees[existingIndex];
    employees[existingIndex] = { ...existing, ...employee, password: employee.password || existing.password };
  } else {
    employees.push(employee);
  }
  
  localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
};

export const deleteEmployee = (id: string): void => {
  let employees = getEmployees();
  employees = employees.filter(e => e.id !== id);
  localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
};

export const authenticateEmployee = (email: string, password?: string): Employee | null => {
  const employees = getEmployees();
  const employee = employees.find(e => e.email.toLowerCase() === email.toLowerCase());
  
  if (!employee) return null;

  // If password is provided, check it. If not (Google Auth), just return user.
  if (password && employee.password !== password) {
    return null;
  }
  
  return employee;
};

export const updateEmployeeLocation = (id: string, lat: number, lng: number): void => {
  const employees = getEmployees();
  const index = employees.findIndex(e => e.id === id);
  if (index >= 0) {
    employees[index].location = { lat, lng };
    employees[index].lastUpdated = new Date().toISOString();
    localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
  }
};

export const bulkUpdateEmployees = (updatedEmployees: Employee[]): void => {
  localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(updatedEmployees));
};

// --- Cab Services ---

export const getCabs = (): Cab[] => {
  const data = localStorage.getItem(STORAGE_KEYS.CABS);
  return data ? JSON.parse(data) : [];
};

export const saveCabs = (cabs: Cab[]): void => {
  localStorage.setItem(STORAGE_KEYS.CABS, JSON.stringify(cabs));
};

export const clearCabs = (): void => {
  localStorage.removeItem(STORAGE_KEYS.CABS);
  // Also need to unassign all employees
  const employees = getEmployees().map(e => ({...e, assignedCabId: null}));
  bulkUpdateEmployees(employees);
};

// --- Seeding for Demo ---

export const seedDatabase = (employees: Employee[]) => {
  localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
  localStorage.removeItem(STORAGE_KEYS.CABS);
};
