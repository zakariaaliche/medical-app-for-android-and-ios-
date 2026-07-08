import axios from 'axios';
import { createContext, useState, useEffect } from 'react';

export const AppContext = createContext();

const AppContextProvider = (props) => {
  const [doctors, setDoctors] = useState([]);
  const backendUrl = 'http://localhost:5000/';  // Backend URL

  // Function to fetch doctors
  const getDoctorsData = async () => {
    try {
      const { data } = await axios.get(`${backendUrl}api/doctor/list`);
      if (data.success) {
        setDoctors(data.doctors);  // Set the fetched doctors data in state
      } else {
        console.error('No doctors found');
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  };

  useEffect(() => {
    getDoctorsData();  // Fetch doctors when the component mounts
  }, []);  // Empty dependency array to run only once

  const value = {
    doctors,  // Share the doctors data with the rest of the app
  };

  return (
    <AppContext.Provider value={value}>
      {props.children}
    </AppContext.Provider>
  );
};

export default AppContextProvider;
