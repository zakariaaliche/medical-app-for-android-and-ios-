import React, { useState, useEffect } from 'react';
import API from '../utils/api2';

const PatientPage = () => {
  const [patients, setPatients] = useState([]);

  useEffect(() => {
    const fetchPatients = async () => {
      const response = await API.get('/patients');
      setPatients(response.data.patients); // Adjust according to the response format
    };
    fetchPatients();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Patients</h1>
      <table className="min-w-full border-collapse">
        <thead>
          <tr>
            <th className="border-b p-2">Name</th>
            <th className="border-b p-2">Age</th>
            <th className="border-b p-2">Medical History</th>
          </tr>
        </thead>
        <tbody>
          {patients.map((patient) => (
            <tr key={patient._id}>
              <td className="border-b p-2">{patient.name}</td>
              <td className="border-b p-2">{patient.age}</td>
              <td className="border-b p-2">{patient.medicalHistory}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PatientPage;
