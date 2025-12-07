import * as XLSX from 'xlsx';
import { Employee, Cab } from '../types';

export const exportAllocationToExcel = (cabs: Cab[], employees: Employee[]) => {
  const data: any[] = [];

  cabs.forEach(cab => {
    cab.assignedEmployeeIds.forEach(empId => {
      const employee = employees.find(e => e.id === empId);
      if (employee) {
        data.push({
          'Cab ID': cab.numberPlate,
          'Employee Name': employee.name,
          'Phone': employee.phone,
          'Shift Time': employee.shiftTime,
          'Latitude': employee.location?.lat.toFixed(6),
          'Longitude': employee.location?.lng.toFixed(6),
          'Address': employee.address
        });
      }
    });
  });

  // Create worksheet
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Allocations");

  // Generate file download
  XLSX.writeFile(wb, `Cab_Allocation_${new Date().toISOString().split('T')[0]}.xlsx`);
};