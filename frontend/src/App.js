import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Navbar         from './components/Navbar';
import Home           from './pages/Home';
import Login          from './pages/Login';
import Register       from './pages/Register';
import Cart           from './pages/Cart';
import Orders         from './pages/Orders';
import CheckIn        from './pages/CheckIn';
import MyAttendance   from './pages/MyAttendance';
import ForgotPassword from './pages/ForgotPassword';
import Profile        from './pages/Profile';
import { PaymentSuccess, PaymentFail } from './pages/Payment';
import Contact        from './pages/Contact';

import AdminDashboard  from './pages/admin/Dashboard';
import AdminProducts   from './pages/admin/Products';
import AdminOrders     from './pages/admin/Orders';
import AdminEmployees  from './pages/admin/Employees';
import AdminAttendance from './pages/admin/Attendance';
import AdminSalary     from './pages/admin/Salary';

function App() {
  return (
    <Router>
      <Navbar />
      <ToastContainer position="top-right" autoClose={3000} />
      <Routes>
        {/* Public */}
        <Route path="/"                element={<Home />} />
        <Route path="/login"           element={<Login />} />
        <Route path="/register"        element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Client */}
        <Route path="/cart"            element={<Cart />} />
        <Route path="/orders"          element={<Orders />} />
        <Route path="/profile"         element={<Profile />} />
        <Route path="/payment-success"  element={<PaymentSuccess />} />
        <Route path="/payment-fail"     element={<PaymentFail />} />
        <Route path="/contact"          element={<Contact />} />

        {/* Employé */}
        <Route path="/checkin"         element={<CheckIn />} />
        <Route path="/my-attendance"   element={<MyAttendance />} />

        {/* Admin */}
        <Route path="/admin"               element={<AdminDashboard />} />
        <Route path="/admin/products"      element={<AdminProducts />} />
        <Route path="/admin/orders"        element={<AdminOrders />} />
        <Route path="/admin/employees"     element={<AdminEmployees />} />
        <Route path="/admin/attendance"    element={<AdminAttendance />} />
        <Route path="/admin/salary"        element={<AdminSalary />} />
      </Routes>
    </Router>
  );
}

export default App;