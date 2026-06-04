import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';

function SalaryReport() {
  const [salaryData, setSalaryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [period, setPeriod] = useState('all');

  useEffect(() => {
    let active = true;

    Promise.all([
      api.get('/api/salary/report'),
      api.get('/api/salary/stats')
    ])
      .then(([reportRes, statsRes]) => {
        if (!active) return;
        setSalaryData(reportRes.data);
        setStats(statsRes.data);
      })
      .catch(() => {
        if (active) alert('Failed to load report');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const getMonthDate = (month) => {
    if (!month) return null;
    const date = new Date(`${month}-01T00:00:00`);
    return Number.isNaN(date.getTime()) ? null : date;
  };

  const isInPeriod = (record) => {
    if (period === 'all') return true;

    const date = getMonthDate(record.month);
    if (!date) return false;

    const now = new Date();

    if (period === 'yearly') {
      return date.getFullYear() === now.getFullYear();
    }

    if (period === 'monthly') {
      return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
    }

    const startOfWeek = new Date(now);
    startOfWeek.setHours(0, 0, 0, 0);
    startOfWeek.setDate(now.getDate() - now.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);

    return date >= startOfWeek && date < endOfWeek;
  };

  const filteredData = salaryData.filter(isInPeriod);

  const totals = filteredData.reduce((acc, r) => ({
    gross: acc.gross + (parseFloat(r.grosssalary) || 0),
    deduction: acc.deduction + (parseFloat(r.totaldeduction) || 0),
    net: acc.net + (parseFloat(r.netsalary) || 0)
  }), { gross: 0, deduction: 0, net: 0 });

  if (loading) return <div className="text-center py-10">Loading...</div>;

  return (
    <div className="bg-blue-300 rounded-lg shadow p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-4">
        <h2 className="text-2xl font-bold">Salary Report</h2>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="p-2 border rounded bg-white"
        >
          <option value="all">All</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
        </select>
      </div>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-blue-100 p-3 rounded"><p className="text-sm">Employees</p><p className="text-2xl font-bold">{stats.totalEmployees}</p></div>
          <div className="bg-green-100 p-3 rounded"><p className="text-sm">Total Gross</p><p className="text-2xl font-bold">${stats.totalGross?.toLocaleString()}</p></div>
          <div className="bg-red-100 p-3 rounded"><p className="text-sm">Total Deductions</p><p className="text-2xl font-bold">${stats.totalDeductions?.toLocaleString()}</p></div>
          <div className="bg-purple-100 p-3 rounded"><p className="text-sm">Total Net</p><p className="text-2xl font-bold">${stats.totalNet?.toLocaleString()}</p></div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border">
          <thead className="bg-gray-100">
            <tr><th className="p-2">Employee</th><th>Position</th><th>Department</th><th>Month</th><th className="text-right">Gross</th><th className="text-right">Deduction</th><th className="text-right">Net</th></tr>
          </thead>
          <tbody>
            {filteredData.map((rec) => (
              <tr key={rec.id} className="border-t">
                <td className="p-2">{rec.firstname} {rec.lastname}</td>
                <td className="p-2">{rec.position}</td>
                <td className="p-2">{rec.departmentname || '-'}</td>
                <td className="p-2">{rec.month}</td>
                <td className="p-2 text-right">${parseFloat(rec.grosssalary).toLocaleString()}</td>
                <td className="p-2 text-right">${parseFloat(rec.totaldeduction).toLocaleString()}</td>
                <td className="p-2 text-right font-bold">${parseFloat(rec.netsalary).toLocaleString()}</td>
              </tr>
            ))}
            {filteredData.length === 0 && (
              <tr>
                <td colSpan="7" className="p-4 text-center text-gray-600">No salary records for this period.</td>
              </tr>
            )}
          </tbody>
          {filteredData.length > 0 && (
            <tfoot className="bg-gray-100 font-bold">
              <tr><td colSpan="4" className="p-2 text-right">Totals:</td><td className="p-2 text-right">${totals.gross.toLocaleString()}</td><td className="p-2 text-right">${totals.deduction.toLocaleString()}</td><td className="p-2 text-right">${totals.net.toLocaleString()}</td></tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}

export default SalaryReport;
