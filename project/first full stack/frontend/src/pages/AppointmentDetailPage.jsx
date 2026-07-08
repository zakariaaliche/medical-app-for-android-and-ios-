import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import API from '../utils/api';

const AppointmentDetailPage = () => {
  const { id } = useParams();
  const [appointment, setAppointment] = useState(null);

  useEffect(() => {
    const fetchAppointmentDetail = async () => {
      const response = await API.get(`/appointments/${id}`);
      setAppointment(response.data.appointment); // Adjust according to response format
    };
    fetchAppointmentDetail();
  }, [id]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Appointment Details</h1>
      {appointment ? (
        <div>
          <p><strong>Patient Name:</strong> {appointment.patientName}</p>
          <p><strong>Appointment Date:</strong> {appointment.appointmentDate}</p>
          <p><strong>Appointment Time:</strong> {appointment.appointmentTime}</p>
          <p><strong>Notes:</strong> {appointment.notes}</p>
        </div>
      ) : (
        <p>Loading appointment details...</p>
      )}
    </div>
  );
};

export default AppointmentDetailPage;
