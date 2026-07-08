import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);  // State to store doctor data
  const [loading, setLoading] = useState(true); // Loading state
  const [error, setError] = useState(null); // Error state

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/doctors'); // Fetch doctors
        console.log('Doctors fetched:', response.data);  // Log the response data
        setDoctors(response.data);  // Set doctors data in state
      } catch (error) {
        console.error('Error fetching doctors:', error);
        setError('Failed to load doctors');  // Set error state
      } finally {
        setLoading(false);  // Set loading to false after data fetch
      }
    };

    fetchDoctors(); // Call the function to fetch data
  }, []);  // Run only once on component mount

  if (loading) return <p>Loading doctors...</p>;  // Show loading state
  if (error) return <p>{error}</p>;  // Display error message

  return (
    <div>
      <h1>Doctors List</h1>
      <ul>
        {doctors.length > 0 ? (
          doctors.map((doctor) => (
            <li key={doctor._id}>
              <h3>{doctor.nom} {doctor.prenom}</h3>
              <p>Email: {doctor.email}</p>
              <p>Specialization: {doctor.specialization}</p>
              <p>Consultation Fee: {doctor.consultationFee}</p>
            </li>
          ))
        ) : (
          <p>No doctors found.</p>
        )}
      </ul>
    </div>
  );
};

export default Doctors;
