import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosConfig';

function EmployeeForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstname: '', lastname: '', position: '', address: '',
    telephone: '', gender: 'M', hireddate: '', departmentcode: ''
  });

  useEffect(() => {
    loadDepartments();
    if (id) loadEmployee();
  }, [id]);

  const loadDepartments = async () => {
    const res = await api.get('/api/departments');
    setDepartments(res.data);
  };

  const loadEmployee = async () => {
    const res = await api.get(`/api/employees/${id}`);
    setFormData(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (id) {
        await api.put(`/api/employees/${id}`, formData);
      } else {
        await api.post('/api/employees', formData);
      }
      navigate('/employees');
    } catch (error) {
      alert('Failed to save');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-blue-300 rounded-lg shadow p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">{id ? 'Edit' : 'Add'} Employee</h2>
      
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-4">
          <input type="text" name="firstname" placeholder="First Name *" required
            className="p-2 border rounded" value={formData.firstname}
            onChange={(e) => setFormData({...formData, firstname: e.target.value})} />
          
          <input type="text" name="lastname" placeholder="Last Name *" required
            className="p-2 border rounded" value={formData.lastname}
            onChange={(e) => setFormData({...formData, lastname: e.target.value})} />
          
          <input type="text" name="position" placeholder="Position *" required
            className="p-2 border rounded" value={formData.position}
            onChange={(e) => setFormData({...formData, position: e.target.value})} />
          
          <select name="gender" className="p-2 border rounded" value={formData.gender}
            onChange={(e) => setFormData({...formData, gender: e.target.value})}>
            <option value="M">Male</option>
            <option value="F">Female</option>
          </select>
          
          <input type="date" name="hireddate" className="p-2 border rounded" value={formData.hireddate}
            onChange={(e) => setFormData({...formData, hireddate: e.target.value})} />
          
          <input type="tel" name="telephone" placeholder="Phone" className="p-2 border rounded" value={formData.telephone}
            onChange={(e) => setFormData({...formData, telephone: e.target.value})} />
          
          <textarea name="address" placeholder="Address" className="p-2 border rounded col-span-2" rows="2" value={formData.address}
            onChange={(e) => setFormData({...formData, address: e.target.value})} />
          
          <select name="departmentcode" className="p-2 border rounded col-span-2" value={formData.departmentcode}
            onChange={(e) => setFormData({...formData, departmentcode: e.target.value})}>
            <option value="">Select Department</option>
            {departments.map(dept => (
              <option key={dept.departmentcode} value={dept.departmentcode}>{dept.departmentname}</option>
            ))}
          </select>
        </div>
        
        <div className="mt-4 flex gap-2">
          <button type="submit" disabled={loading} className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
            {loading ? 'Saving...' : 'Save'}
          </button>
          <button type="button" onClick={() => navigate('/employees')} className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default EmployeeForm;