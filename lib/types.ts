export interface EmployeeCheckIn {
  workday: string;
  accessDate: string;
  accessTime: string;
  fullName: string;
  department: string;
  employeeID: string;
  nameTitle: string;
  shift: string;
  factory: string;
}

export interface ApiResponse<T> {
  code: string | null;
  status: boolean;
  messages: string | null;
  data: T;
}

export interface CheckInStats {
  before8AM: number;
  after8AM: number;
  total: number;
  before8AMPercentage: number;
  after8AMPercentage: number;
}
