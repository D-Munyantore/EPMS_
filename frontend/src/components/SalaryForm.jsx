import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';

function SalaryForm() {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [salaryRecords, setSalaryRecords] = useState([]);
  const [formData, setFormData] = useState({ grosssalary: '', totaldeduction: '', month: '' });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    const res = await api.get('/api/employees');
    setEmployees(res.data);
  };

  const loadSalaryRecords = async (empId) => {
    const res = await api.get(`/api/salary/employee/${empId}`);
    setSalaryRecords(res.data);
  };

  const handleEmployeeSelect = (empId) => {
    setSelectedEmployee(empId);
    if (empId) loadSalaryRecords(empId);
    setFormData({ grosssalary: '', totaldeduction: '', month: '' });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/api/salary/${editingId}`, formData);
      } else {
        await api.post('/api/salary', { employeenumber: selectedEmployee, ...formData });
      }
      alert('Saved!');
      setFormData({ grosssalary: '', totaldeduction: '', month: '' });
      setEditingId(null);
      loadSalaryRecords(selectedEmployee);
    } catch (error) {
      alert('Failed to save');
    }
  };

  const netSalary = (formData.grosssalary || 0) - (formData.totaldeduction || 0);

  return (
    <div className="bg-blue-300 rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold mb-4">Salary Management</h2>

      <select className="w-full p-2 border rounded mb-4" value={selectedEmployee} onChange={(e) => handleEmployeeSelect(e.target.value)}>
        <option value="">Select Employee</option>
        {employees.map(emp => (
          <option key={emp.employeenumber} value={emp.employeenumber}>{emp.firstname} {emp.lastname}</option>
        ))}
      </select>

      {selectedEmployee && (
        <>
          <form onSubmit={handleSubmit} className="mb-4 p-4 bg-gray-50 rounded">
            <h3 className="font-bold mb-2">{editingId ? 'Edit' : 'Add'} Salary</h3>
            <div className="grid grid-cols-2 gap-2">
              <input type="month" name="month" required value={formData.month}
                onChange={(e) => setFormData({...formData, month: e.target.value})}
                className="p-2 border rounded" />
              <input type="number" name="grosssalary" placeholder="Gross Salary" required value={formData.grosssalary}
                onChange={(e) => setFormData({...formData, grosssalary: e.target.value})}
                className="p-2 border rounded" />
              <input type="number" name="totaldeduction" placeholder="Deduction" required value={formData.totaldeduction}
                onChange={(e) => setFormData({...formData, totaldeduction: e.target.value})}
                className="p-2 border rounded" />
              <div className="p-2 bg-green-100 rounded font-bold">Net: ${netSalary}</div>
            </div>
            <button type="submit" className="mt-2 bg-blue-500 text-white px-4 py-1 rounded">{editingId ? 'Update' : 'Save'}</button>
          </form>

          <h3 className="font-bold mb-2">Salary History</h3>
          <table className="w-full border">
            <thead className="bg-gray-100">
              <tr><th className="p-2">Month</th><th>Gross</th><th>Deduction</th><th>Net</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {salaryRecords.map(rec => (
                <tr key={rec.id} className="border-t">
                  <td className="p-2">{rec.month}</td>
                  <td>${rec.grosssalary}</td>
                  <td>${rec.totaldeduction}</td>
                  <td className="font-bold">${rec.netsalary}</td>
                  <td>
                    <button onClick={() => { setEditingId(rec.id); setFormData(rec); }} className="text-blue-500 mr-2">Edit</button>
                    <button onClick={async () => { if(confirm('Delete?')){ await api.delete(`/api/salary/${rec.id}`); loadSalaryRecords(selectedEmployee); } }} className="text-red-500">Del</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}

export default SalaryForm;