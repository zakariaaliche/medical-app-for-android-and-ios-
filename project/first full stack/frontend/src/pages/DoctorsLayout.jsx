// In DoctorLayout.jsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import API from '../utils/api';
const DoctorLayout = () => {
  return (
    <div className="flex">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 text-white p-4">
        <h2 className="text-lg font-bold mb-4">Doctor Menu</h2>
        <ul>
          <li className="mb-2"><a href="/doctors/dashboard">Dashboard</a></li>
          <li className="mb-2"><a href="/doctors/appointments">Appointments</a></li>
          <li className="mb-2"><a href="/doctors/profile">Profile</a></li>
          {/* Add more links as needed */}
        </ul>
      </aside>
      {/* Main Content */}
      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
};

export default DoctorLayout;
