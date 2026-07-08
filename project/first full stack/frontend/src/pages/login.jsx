import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext'; // Import useAuth hook
import { useNavigate } from 'react-router-dom';
import API from '../utils/api2'; // Ensure this points to your Flask API

const Login = () => {
  const { login } = useAuth(); // Access login function from context
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
  
    try {
      const response = await API.post('/api/auth/login', { email, password });
  
      if (response.data.token) {
        // Store token and user data in localStorage (for persistence across sessions)
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('_id', response.data.user._id); // Store user _id
        localStorage.setItem('doctorId', response.data.user._id); // Store doctorId
        
        // Create the user object
        const userData = {
          email: response.data.user.email,
          role: response.data.user.role,
          _id: response.data.user._id,
          firstName: response.data.user.firstName
        };
        
        // Store in localStorage
        localStorage.setItem('user', JSON.stringify(userData));
        
        // IMPORTANT: Update the AuthContext state with login function
        login(userData, response.data.token);
        
        console.log('User logged in:', userData);
        console.log('doctorId stored in localStorage:', response.data.user._id);
  
        // Redirect based on user role
        if (response.data.user.role === 'doctor') {
          window.location.href = `/Dashboard?userId=${response.data.user._id}&firstName=${response.data.user.firstName}&specialization=${response.data.user.specialization}`;
        } else if (response.data.user.role === 'patient') {
          navigate('/home'); // Redirect to patient home page
        }
      } else {
        setError(response.data.message || 'Login failed');
      }
    } catch (err) {
      console.error("Login error:", err);
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 px-6 py-8 flex flex-col">
      {/* Header */}
      <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full">
        {/* App Logo/Icon Area */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-blue-600 rounded-full mx-auto mb-6 flex items-center justify-center shadow-lg">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h1 className="text-3xl font-light text-gray-800 mb-2">Welcome Back</h1>
          <p className="text-gray-500 text-base">Log in to book an appointment</p>
        </div>

        {/* Login Form */}
        <div className="space-y-6">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-r-lg">
              <div className="flex">
                <svg className="w-5 h-5 text-red-400 mr-3 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Input */}
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-14 px-4 pt-6 pb-2 text-gray-900 bg-gray-50 border-0 border-b-2 border-gray-200 rounded-t-lg focus:outline-none focus:ring-0 focus:border-blue-600 peer transition-colors duration-200"
                placeholder=" "
                required
              />
              <label className="absolute text-gray-500 duration-300 transform -translate-y-4 scale-75 top-4 left-4 origin-[0] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4 pointer-events-none">
                Email
              </label>
            </div>

            {/* Password Input */}
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-14 px-4 pt-6 pb-2 text-gray-900 bg-gray-50 border-0 border-b-2 border-gray-200 rounded-t-lg focus:outline-none focus:ring-0 focus:border-blue-600 peer transition-colors duration-200"
                placeholder=" "
                required
              />
              <label className="absolute text-gray-500 duration-300 transform -translate-y-4 scale-75 top-4 left-4 origin-[0] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4 pointer-events-none">
                Password
              </label>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-blue-300 mt-8"
            >
              Login
            </button>

            {/* Sign Up Link */}
            <p className="mt-8 text-center text-gray-600">
              Don't have an account?{' '}
              <button 
                type="button"
                onClick={() => navigate('/signup')}
                className="text-blue-600 hover:text-blue-700 font-medium hover:underline focus:outline-none transition-colors duration-200"
              >
                Create account here
              </button>
            </p>
          </form>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center">
        <p className="text-xs text-gray-400">
          By signing in, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
};

export default Login;