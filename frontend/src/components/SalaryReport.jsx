import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';

function SalaryReport() {
  const [salaryData, setSalaryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [reportRes, statsRes] = await Promise.all([
        api.get('/api/salary/report'),
        api.get('/api/salary/stats')
      ]);
      setSalaryData(reportRes.data);
      setStats(statsRes.data);
    } catch (error) {
      alert('Failed to load report');
    } finally {
      setLoading(false);
    }
  };

  const totals = salaryData.reduce((acc, r) => ({
    gross: acc.gross + (parseFloat(r.grosssalary) || 0),
    deduction: acc.deduction + (parseFloat(r.totaldeduction) || 0),
    net: acc.net + (parseFloat(r.netsalary) || 0)
  }), { gross: 0, deduction: 0, net: 0 });

  if (loading) return <div className="text-center py-10">Loading...</div>;

  return (
    <div className="bg-blue-300 rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold mb-4">Salary Report</h2>

      {stats && (
        <div className="grid grid-cols-4 gap-3 mb-6">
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
            {salaryData.map((rec, i) => (
              <tr key={i} className="border-t">
                <td className="p-2">{rec.firstname} {rec.lastname}</td>
                <td className="p-2">{rec.position}</td>
                <td className="p-2">{rec.departmentname || '-'}</td>
                <td className="p-2">{rec.month}</td>
                <td className="p-2 text-right">${parseFloat(rec.grosssalary).toLocaleString()}</td>
                <td className="p-2 text-right">${parseFloat(rec.totaldeduction).toLocaleString()}</td>
                <td className="p-2 text-right font-bold">${parseFloat(rec.netsalary).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
          {salaryData.length > 0 && (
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