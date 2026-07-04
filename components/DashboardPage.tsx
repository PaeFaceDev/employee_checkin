'use client';

import { useState, useEffect } from 'react';
import { getEmployeesByDateRange, isBefore8AM, formatDateTime } from '@/lib/api';
import { EmployeeCheckIn, CheckInStats } from '@/lib/types';

export default function DashboardPage() {
  const today = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [employees, setEmployees] = useState<EmployeeCheckIn[]>([]);
  const [stats, setStats] = useState<CheckInStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculateStats = (data: EmployeeCheckIn[]): CheckInStats => {
    const before8AM = data.filter((emp) => isBefore8AM(emp.accessTime)).length;
    const after8AM = data.length - before8AM;
    const total = data.length;

    return {
      before8AM,
      after8AM,
      total,
      before8AMPercentage: total > 0 ? (before8AM / total) * 100 : 0,
      after8AMPercentage: total > 0 ? (after8AM / total) * 100 : 0,
    };
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getEmployeesByDateRange(startDate, endDate);
      setEmployees(data);
      setStats(calculateStats(data));
    } catch (err) {
      setError('Failed to fetch employee data. Please check if the API is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData();
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Employee Check-In Dashboard
        </h1>
        <p className="text-gray-600">
          Analytics and insights for employee attendance
        </p>
      </div>

      {/* Date Range Filter Card */}
      <div className="bg-white rounded-lg border border-gray-300 p-6 mb-6">
        <form onSubmit={handleSubmit} className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-2">
              Start Date
            </label>
            <input
              type="date"
              id="startDate"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-2">
              End Date
            </label>
            <input
              type="date"
              id="endDate"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400 font-medium"
          >
            {loading ? 'Loading...' : 'Update Dashboard'}
          </button>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Check-ins */}
          <div className="bg-white rounded-lg border border-gray-300 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total Check-ins</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <span className="text-2xl">👥</span>
              </div>
            </div>
          </div>

          {/* Before 8 AM */}
          <div className="bg-white rounded-lg border border-gray-300 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Before 8 AM</p>
                <p className="text-3xl font-bold text-green-600">{stats.before8AM}</p>
                <p className="text-sm text-gray-500 mt-1">{stats.before8AMPercentage.toFixed(1)}%</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <span className="text-2xl">✅</span>
              </div>
            </div>
          </div>

          {/* After 8 AM */}
          <div className="bg-white rounded-lg border border-gray-300 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">After 8 AM</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.after8AM}</p>
                <p className="text-sm text-gray-500 mt-1">{stats.after8AMPercentage.toFixed(1)}%</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-lg">
                <span className="text-2xl">⏰</span>
              </div>
            </div>
          </div>

          {/* On-time Rate */}
          <div className="bg-white rounded-lg border border-gray-300 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">On-time Rate</p>
                <p className="text-3xl font-bold text-indigo-600">
                  {stats.before8AMPercentage.toFixed(1)}%
                </p>
                <p className="text-sm text-gray-500 mt-1">Before 8 AM</p>
              </div>
              <div className="p-3 bg-indigo-100 rounded-lg">
                <span className="text-2xl">📈</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Progress Bar */}
      {stats && stats.total > 0 && (
        <div className="bg-white rounded-lg border border-gray-300 p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Check-in Distribution</h2>
          <div className="relative h-4 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="absolute top-0 left-0 h-full bg-green-500 transition-all duration-500"
              style={{ width: `${stats.before8AMPercentage}%` }}
            />
            <div
              className="absolute top-0 h-full bg-yellow-500 transition-all duration-500"
              style={{ width: `${stats.after8AMPercentage}%`, left: `${stats.before8AMPercentage}%` }}
            />
          </div>
          <div className="flex justify-between mt-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full" />
              <span className="text-gray-600">Before 8 AM: {stats.before8AMPercentage.toFixed(1)}%</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full" />
              <span className="text-gray-600">After 8 AM: {stats.after8AMPercentage.toFixed(1)}%</span>
            </div>
          </div>
        </div>
      )}

      {/* Recent Check-ins */}
      <div className="bg-white rounded-lg border border-gray-300 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-300">
          <h2 className="text-lg font-semibold text-gray-900">Recent Check-ins</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Check-In Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-300">
              {employees.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-gray-500">
                    <p className="font-medium">No records found</p>
                    <p className="text-sm">Try adjusting the date range</p>
                  </td>
                </tr>
              ) : (
                employees.slice(0, 10).map((employee) => (
                  <tr 
                    key={`${employee.workday}-${employee.accessTime}`} 
                    className="hover:bg-gray-50"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {employee.fullName.trim()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {formatDateTime(employee.accessDate, employee.accessTime)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {isBefore8AM(employee.accessTime) ? (
                        <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          On Time
                        </span>
                      ) : (
                        <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                          Late
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
