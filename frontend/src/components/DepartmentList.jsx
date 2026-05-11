import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';

function DepartmentList() {
  const [departments, setDepartments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({ departmentcode: '', departmentname: '', grosssalary: '', totaldeduction: '' });

  useEffect(() => {
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    const res = await api.get('/api/departments');
    setDepartments(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/api/departments/${editing.departmentcode}`, formData);
      } else {
        await api.post('/api/departments', formData);
      }
      setShowForm(false);
      setEditing(null);
      setFormData({ departmentcode: '', departmentname: '', grosssalary: '', totaldeduction: '' });
      loadDepartments();
    } catch (error) {
      alert('Failed to save');
    }
  };

  const deleteDepartment = async (code, name) => {
    if (confirm(`Delete ${name}?`)) {
      await api.delete(`/api/departments/${code}`);
      loadDepartments();
    }
  };

  return (
    <div className="bg-blue-300 rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Departments</h2>
        <button onClick={() => { setShowForm(!showForm); setEditing(null); }} className="bg-blue-500 text-white px-4 py-2 rounded">
          {showForm ? 'Cancel' : '+ Add'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 p-4 bg-gray-50 rounded">
          <h3 className="font-bold mb-2">{editing ? 'Edit' : 'New'} Department</h3>
          <div className="grid grid-cols-2 gap-2">
            <input type="text" name="departmentcode" placeholder="Code" value={formData.departmentcode}
              onChange={(e) => setFormData({...formData, departmentcode: e.target.value})} required disabled={editing}
              className="p-2 border rounded" />
            <input type="text" name="departmentname" placeholder="Name" value={formData.departmentname}
              onChange={(e) => setFormData({...formData, departmentname: e.target.value})} required
              className="p-2 border rounded" />
            <input type="number" name="grosssalary" placeholder="Gross Salary" value={formData.grosssalary}
              onChange={(e) => setFormData({...formData, grosssalary: e.target.value})}
              className="p-2 border rounded" />
            <input type="number" name="totaldeduction" placeholder="Deduction" value={formData.totaldeduction}
              onChange={(e) => setFormData({...formData, totaldeduction: e.target.value})}
              className="p-2 border rounded" />
          </div>
          <button type="submit" className="mt-2 bg-green-500 text-white px-4 py-1 rounded">{editing ? 'Update' : 'Save'}</button>
        </form>
      )}

      <div className="grid gap-3">
        {departments.map(dept => (
          <div key={dept.departmentcode} className="border rounded p-3 flex justify-between items-center">
            <div>
              <h3 className="font-bold">{dept.departmentname}</h3>
              <p className="text-sm text-gray-500">Code: {dept.departmentcode}</p>
              <p className="text-sm">Gross: ${dept.grosssalary || 0} | Deduction: ${dept.totaldeduction || 0}</p>
            </div>
            <div>
              <button onClick={() => { setEditing(dept); setFormData(dept); setShowForm(true); }} className="text-blue-500 mr-2">Edit</button>
              <button onClick={() => deleteDepartment(dept.departmentcode, dept.departmentname)} className="text-red-500">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DepartmentList;