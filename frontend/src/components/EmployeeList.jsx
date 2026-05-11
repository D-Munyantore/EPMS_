import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosConfig';

function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      const res = await api.get('/api/employees');
      setEmployees(res.data);
    } catch (error) {
      alert('Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  const deleteEmployee = async (id, name) => {
    if (confirm(`Delete ${name}?`)) {
      try {
        await api.delete(`/api/employees/${id}`);
        loadEmployees();
      } catch (error) {
        alert('Delete failed');
      }
    }
  };

  const filteredEmployees = employees.filter(emp =>
    `${emp.firstname} ${emp.lastname} ${emp.position}`.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="text-center py-10">Loading...</div>;

  return (
    <div className="bg-blue-300 rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Employees</h2>
        <Link to="/employees/new" className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
          + Add Employee
        </Link>
      </div>

      <input
        type="text"
        placeholder="Search..."
        className="w-full p-2 border rounded mb-4"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 text-left bg-blue-400 text-white">ID</th>
              <th className="p-2 text-left bg-blue-400 text-white">Name</th>
              <th className="p-2 text-left bg-blue-400 text-white">Position</th>
              <th className="p-2 text-left bg-blue-400 text-white">Department</th>
              <th className="p-2 text-left bg-blue-400 text-white">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredEmployees.map(emp => (
              <tr key={emp.employeenumber} className="border-t">
                <td className="p-2">{emp.employeenumber}</td>
                <td className="p-2">{emp.firstname} {emp.lastname}</td>
                <td className="p-2">{emp.position}</td>
                <td className="p-2">{emp.departmentname || '-'}</td>
                <td className="p-2">
                  <Link to={`/employees/edit/${emp.employeenumber}`} className="text-blue-500 mr-2">Edit</Link>
                  <button onClick={() => deleteEmployee(emp.employeenumber, emp.firstname)} className="text-red-500">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredEmployees.length === 0 && <p className="text-center py-4">No employees found</p>}
      </div>
    </div>
  );
}

export default EmployeeList;