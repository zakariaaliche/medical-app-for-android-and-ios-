import React from 'react';
import { Link } from 'react-router-dom';

const DoctorDashboard = () => {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Doctor Dashboard</h1>
      <p>Welcome to your dashboard. Here you can manage appointments, view patient records, and see analytics.</p>

      {/* Links to other pages */}
      <div className="mt-4">
        <Link to="/appointments" className="text-blue-500 mr-4">View Appointments</Link>
        <Link to="/patients" className="text-blue-500">View Patients</Link>
      </div>
    </div>
  );
};

export default DoctorDashboard;
