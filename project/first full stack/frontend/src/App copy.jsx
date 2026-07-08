import React from 'react';
import { Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext'; // Import the AuthProvider for authentication management
import Home from './pages/home'; // Home page
import UserHome from './pages/userHomePage'; // User home page
import Login from './pages/login'; // Login page
import About from './pages/about'; // About page
import Contact from './pages/contact'; // Contact page
import MyProfile from './pages/MyProfile'; // My Profile page
import MyAppointments from './pages/MyAppointments'; // My Appointments page
import Appointment from './pages/Appointment'; // Appointment page
import Navbar from './components/Navbar'; // Navbar component
import Footer from './components/Footer'; // Footer component
import SignUp from './pages/signUp'; // SignUp page
import SearchResults from './pages/SearchResults'; // Search Results page
import Dashboard from './pages/Dashboard'; // Search Results page
import { MainLayout } from "@/components/dashboard/MainLayout";
import Appointments from "./pages/Appointments";
import History from "./pages/History";
import Ready from "./pages/Ready";
import Banned from "./pages/banned";
import Settings from "./pages/Settings";
import BlacklistedPatients from "./pages/BlacklistedPatients";
import Profile from "./pages/profile";
import DoctorDashboard from './pages/DoctorDashboard'; // Doctor Dashboard page
import Doctors from './pages/doctors'; // Doctors page (filters and list)
import { ToastContainer } from 'react-toastify'; // Toast notifications
import 'react-toastify/dist/ReactToastify.css'; // Toast styles

const App = () => {
  return (
    <AuthProvider> {/* Wrap the app with AuthProvider for authentication */}
      <div className="mx-4 sm:mx-[10%]">
        <Navbar /> {/* Navbar component */}
        <Routes> {/* Define the routes for the app */}
          <Route path="/" element={<Home />} /> {/* Home page */}
          <Route path="/home" element={<UserHome />} /> {/* User home page */}
          <Route path="/search" element={<SearchResults />} /> {/* Search results page */}
          <Route path="/login" element={<Login />} /> {/* Login page */}
          <Route path="/signup" element={<SignUp />} /> {/* SignUp page */}
          <Route path="/about" element={<About />} /> {/* About page */}
          <Route path="/contact" element={<Contact />} /> {/* Contact page */}
          <Route path="/my-profile" element={<MyProfile />} /> {/* My Profile page */}
          <Route path="/my-appointments" element={<MyAppointments />} /> {/* My Appointments page */}
          <Route path="/appointment/:docId" element={<Appointment />} /> {/* Appointment details page */}
          <Route path="/doctors/dashboard" element={<DoctorDashboard />} /> {/* Doctor Dashboard page */}
          <Route path="/doctors" element={<Doctors />} /> {/* Doctors page (list and filters) */}
          <Route path="/doctors/:speciality" element={<Doctors />} /> {/* Doctors page with speciality filter */}
          <Route path="/Dashboard" element={<MainLayout><Dashboard /></MainLayout>} />
          <Route path="/appointments" element={<MainLayout><Appointments /></MainLayout>} />
          <Route path="/history" element={<MainLayout><History /></MainLayout>} />
          <Route path="/Ready" element={<MainLayout><Ready /></MainLayout>} />
          <Route path="/banned" element={<MainLayout><Banned /></MainLayout>} />
          <Route path="/settings" element={<MainLayout><Settings /></MainLayout>} />
          <Route path="/blacklisted" element={<MainLayout><BlacklistedPatients /></MainLayout>} />
          <Route path="/profile" element={<MainLayout><Profile /></MainLayout>} />

        </Routes>
        <Footer /> {/* Footer component */}
        <ToastContainer /> {/* Toast notifications container */}
      </div>
    </AuthProvider>
  );
};

export default App;
