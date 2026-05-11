import { BrowserRouter, Routes, Route, Link, Outlet, useLocation, Navigate } from 'react-router-dom';
import EmployeeList from './components/EmployeeList';
import EmployeeForm from './components/EmployeeForm';
import DepartmentList from './components/DepartmentList';
import SalaryForm from './components/SalaryForm';
import SalaryReport from './components/SalaryReport';
import Login from './components/Login';

// Protected Route component
function ProtectedRoute({ children }) {
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  return isLoggedIn ? children : <Navigate to="/login" />;
}

function NavLink({ to, children }) {
  const location = useLocation();
  const isActive = location.pathname === to || 
                   (to !== '/' && location.pathname.startsWith(to));
  
  return (
    <Link 
      to={to} 
      className={`px-3 py-2 rounded-lg transition-all duration-200 font-medium ${
        isActive 
          ? 'bg-white/20 text-white shadow-sm' 
          : 'text-white/80 hover:bg-white/10 hover:text-white'
      }`}
    >
      {children}
    </Link>
  );
}

function Layout() {
  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="bg-gradient-to-r from-blue-600 to-blue-700 sticky top-0 z-50 shadow-lg">
        <div className="container mx-auto px-4 py-3">
          <div className="flex flex-col md:flex-row justify-between items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="text-2xl">💵</div>
              <h1 className="text-xl font-bold text-white">
                EPMS
              </h1>
              <span className="text-xs text-blue-100 ml-2 hidden sm:inline">Enterprise Payroll</span>
            </div>
            
            <div className="flex flex-wrap justify-center gap-1">
              <NavLink to="/employees">👥 Employees</NavLink>
              <NavLink to="/departments">🏢 Departments</NavLink>
              <NavLink to="/salary">💰 Salary</NavLink>
              <NavLink to="/report">📊 Reports</NavLink>
            </div>

            <button
              onClick={handleLogout}
              className="px-3 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-white transition"
            >
              🚪 Logout
            </button>
          </div>
        </div>
      </nav>
      
      <main className="flex-1 container mx-auto px-4 py-6 md:px-6 md:py-8">
        <div className="animate-fadeInUp">
          <Outlet />
        </div>
      </main>
      
      <footer className="border-t border-gray-200 py-4 text-center text-xs text-gray-500">
        <p>© 2024 EPMS - Enterprise Payroll Management System</p>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<EmployeeList />} />
          <Route path="employees" element={<EmployeeList />} />
          <Route path="employees/new" element={<EmployeeForm />} />
          <Route path="employees/edit/:id" element={<EmployeeForm />} />
          <Route path="departments" element={<DepartmentList />} />
          <Route path="salary" element={<SalaryForm />} />
          <Route path="report" element={<SalaryReport />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;