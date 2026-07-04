import { EmployeeCheckIn, ApiResponse } from './types';

export async function getEmployeesByDateRange(
  startDate: string,
  endDate: string
): Promise<EmployeeCheckIn[]> {
  try {
    const response = await fetch(
      `/api/employees?startDate=${startDate}&endDate=${endDate}`
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result: ApiResponse<EmployeeCheckIn[]> = await response.json();
    
    if (!result.status) {
      throw new Error(result.messages || 'API returned error status');
    }
    
    return result.data || [];
  } catch (error) {
    console.error('Error fetching employee data:', error);
    throw error;
  }
}

export function formatDateTime(accessDate: string, accessTime: string): string {
  const date = new Date(accessDate);
  const [hours, minutes, seconds] = accessTime.split(':').map(Number);
  date.setHours(hours, minutes, seconds);
  
  return date.toLocaleString('th-TH', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function isBefore8AM(accessTime: string): boolean {
  const [hours, minutes, seconds] = accessTime.split(':').map(Number);
  return hours < 8;
}
