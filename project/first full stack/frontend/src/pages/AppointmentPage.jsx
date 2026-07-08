import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';

const AppointmentPage = () => {
  const [appointments, setAppointments] = useState([]);

  // Fetch appointments when the component mounts
  useEffect(() => {
    const fetchAppointments = async () => {
      const response = await API.get('/appointments');
      setAppointments(response.data.appointments); // Adjust according to the response format
    };
    fetchAppointments();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Appointments</h1>

      <table className="min-w-full border-collapse">
        <thead>
          <tr>
            <th className="border-b p-2">Patient Name</th>
            <th className="border-b p-2">Date</th>
            <th className="border-b p-2">Time</th>
            <th className="border-b p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {appointments.map((appointment) => (
            <tr key={appointment._id}>
              <td className="border-b p-2">{appointment.patientName}</td>
              <td className="border-b p-2">{appointment.appointmentDate}</td>
              <td className="border-b p-2">{appointment.appointmentTime}</td>
              <td className="border-b p-2">
                <Link to={`/appointments/${appointment._id}`} className="text-blue-500">View Details</Link>
                {/* You can add buttons for accept/cancel here */}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AppointmentPage;
