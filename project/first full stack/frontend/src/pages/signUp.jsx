import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../utils/api2';

const Signup = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    birthDate: '',
    gender: '',
    phone: '',
    address: {
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: ''
    },
    chifaNumber: '',
    email: '',
    password: '',
    role: '',
    specialization: '',
    consultationFee: ''
  });

  // Validation functions
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password) => {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
  };

  const validatePhone = (phone) => {
    // Remove spaces and special characters for validation
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
    // Check if it's 9 digits (local) or starts with +213 followed by 9 digits
    const phoneRegex = /^(\+213\d{9}|0[567]\d{8})$/;
    return phoneRegex.test(cleanPhone);
  };

  const validateChifaNumber = (chifaNumber) => {
    const cleanChifa = chifaNumber.replace(/\s/g, '');
    return /^\d{16}$/.test(cleanChifa);
  };

  const validateCurrentStep = () => {
    const newErrors = {};

    switch(step) {
      case 1:
        if (!formData.firstName.trim()) {
          newErrors.firstName = 'First name is required';
        }
        if (!formData.lastName.trim()) {
          newErrors.lastName = 'Last name is required';
        }
        break;

      case 2:
        if (!formData.birthDate) {
          newErrors.birthDate = 'Birth date is required';
        }
        if (!formData.gender) {
          newErrors.gender = 'Gender is required';
        }
        break;

      case 3:
        if (!formData.phone.trim()) {
          newErrors.phone = 'Phone number is required';
        } else if (!validatePhone(formData.phone)) {
          newErrors.phone = 'Phone number must be 9 digits (05/06/07...) or start with +213';
        }
        break;

      case 4:
        if (!formData.address.street.trim()) {
          newErrors.street = 'Street address is required';
        }
        if (!formData.address.city.trim()) {
          newErrors.city = 'City is required';
        }
        if (!formData.address.state.trim()) {
          newErrors.state = 'State/Province is required';
        }
        break;

      case 5:
        if (!formData.address.postalCode.trim()) {
          newErrors.postalCode = 'Postal code is required';
        }
        if (!formData.address.country.trim()) {
          newErrors.country = 'Country is required';
        }
        break;

      case 6:
        if (!formData.chifaNumber.trim()) {
          newErrors.chifaNumber = 'Chifa number is required';
        } else if (!validateChifaNumber(formData.chifaNumber)) {
          newErrors.chifaNumber = 'Chifa number must be exactly 16 digits';
        }
        break;

      case 7:
        if (!formData.email.trim()) {
          newErrors.email = 'Email is required';
        } else if (!validateEmail(formData.email)) {
          newErrors.email = 'Please enter a valid email address';
        }
        break;

      case 8:
        if (!formData.password) {
          newErrors.password = 'Password is required';
        } else if (!validatePassword(formData.password)) {
          newErrors.password = 'Password must be at least 8 characters with uppercase, lowercase, and numbers';
        }
        break;

      case 9:
        if (!formData.role) {
          newErrors.role = 'Account type is required';
        }
        if (formData.role === 'doctor') {
          if (!formData.specialization.trim()) {
            newErrors.specialization = 'Specialization is required for doctors';
          }
          if (!formData.consultationFee || formData.consultationFee <= 0) {
            newErrors.consultationFee = 'Consultation fee must be greater than 0';
          }
        }
        break;

      default:
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  // Handle address change
  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      address: {
        ...formData.address,
        [name]: value
      }
    });
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  // Go to next step
  const nextStep = () => {
    if (validateCurrentStep()) {
      setStep(prev => Math.min(prev + 1, 9));
    }
  };

  // Go to previous step
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateCurrentStep()) {
      return;
    }

    console.log('Submitting:', formData);

    try {
      const response = await API.post('/auth/signup', formData);

      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        navigate('/login');
      } else {
        alert('Signup succeeded but no authentication token was received');
      }
      
    } catch (error) {
      console.error('Signup failed:', error.response?.data || error.message);
      alert(error.response?.data?.message || 'Signup failed. Please try again.');
    }
  };

  // Render error message
  const renderError = (fieldName) => {
    if (errors[fieldName]) {
      return (
        <div className="flex items-center mt-2 p-2 bg-red-50 border border-red-200 rounded-md">
          <svg className="w-4 h-4 text-red-500 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="text-red-700 text-sm font-medium">{errors[fieldName]}</p>
        </div>
      );
    }
    return null;
  };

  // Render the step content dynamically based on the current step
  const renderStepContent = () => {
    switch(step) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="w-full">
              <label className="block text-gray-600">First Name</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                className={`w-full p-3 border-2 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.firstName 
                    ? 'border-red-400 bg-red-50 focus:border-red-500 focus:ring-red-200' 
                    : 'border-gray-300 hover:border-gray-400 focus:border-blue-500'
                }`}
                required
              />
              {renderError('firstName')}
            </div>
            <div className="w-full">
              <label className="block text-gray-600">Last Name</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className={`w-full p-3 border-2 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.lastName 
                    ? 'border-red-400 bg-red-50 focus:border-red-500 focus:ring-red-200' 
                    : 'border-gray-300 hover:border-gray-400 focus:border-blue-500'
                }`}
                required
              />
              {renderError('lastName')}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <div className="w-full">
              <label className="block text-gray-600">Birth Date</label>
              <input
                type="date"
                name="birthDate"
                value={formData.birthDate}
                onChange={handleChange}
                className={`w-full p-3 border-2 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.birthDate 
                    ? 'border-red-400 bg-red-50 focus:border-red-500 focus:ring-red-200' 
                    : 'border-gray-300 hover:border-gray-400 focus:border-blue-500'
                }`}
                required
              />
              {renderError('birthDate')}
            </div>
            <div className="w-full">
              <label className="block text-gray-600">Gender</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className={`w-full p-3 border-2 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.gender 
                    ? 'border-red-400 bg-red-50 focus:border-red-500 focus:ring-red-200' 
                    : 'border-gray-300 hover:border-gray-400 focus:border-blue-500'
                }`}
                required
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              {renderError('gender')}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="w-full">
            <label className="block text-gray-600">Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className={`w-full p-3 border-2 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.phone 
                  ? 'border-red-400 bg-red-50 focus:border-red-500 focus:ring-red-200' 
                  : 'border-gray-300 hover:border-gray-400 focus:border-blue-500'
              }`}
              placeholder="05/06/07... or +213..."
              required
            />
            <div className="flex items-center mt-2 p-2 bg-blue-50 border border-blue-200 rounded-md">
              <svg className="w-4 h-4 text-blue-500 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <p className="text-blue-700 text-sm">
                Format: 9 digits starting with 05/06/07 or +213 followed by 9 digits
              </p>
            </div>
            {renderError('phone')}
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <div className="w-full">
              <label className="block text-gray-600">Street Address</label>
              <input
                type="text"
                name="street"
                value={formData.address.street}
                onChange={handleAddressChange}
                className={`w-full p-3 border-2 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.street 
                    ? 'border-red-400 bg-red-50 focus:border-red-500 focus:ring-red-200' 
                    : 'border-gray-300 hover:border-gray-400 focus:border-blue-500'
                }`}
                required
              />
              {renderError('street')}
            </div>
            <div className="w-full">
              <label className="block text-gray-600">City</label>
              <input
                type="text"
                name="city"
                value={formData.address.city}
                onChange={handleAddressChange}
                className={`w-full p-3 border-2 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.city 
                    ? 'border-red-400 bg-red-50 focus:border-red-500 focus:ring-red-200' 
                    : 'border-gray-300 hover:border-gray-400 focus:border-blue-500'
                }`}
                required
              />
              {renderError('city')}
            </div>
            <div className="w-full">
              <label className="block text-gray-600">State/Province</label>
              <input
                type="text"
                name="state"
                value={formData.address.state}
                onChange={handleAddressChange}
                className={`w-full p-3 border-2 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.state 
                    ? 'border-red-400 bg-red-50 focus:border-red-500 focus:ring-red-200' 
                    : 'border-gray-300 hover:border-gray-400 focus:border-blue-500'
                }`}
                required
              />
              {renderError('state')}
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-4">
            <div className="w-full">
              <label className="block text-gray-600">Postal Code</label>
              <input
                type="text"
                name="postalCode"
                value={formData.address.postalCode}
                onChange={handleAddressChange}
                className={`w-full p-2 border rounded ${errors.postalCode ? 'border-red-500' : 'border-gray-300'}`}
                required
              />
              {renderError('postalCode')}
            </div>
            <div className="w-full">
              <label className="block text-gray-600">Country</label>
              <input
                type="text"
                name="country"
                value={formData.address.country}
                onChange={handleAddressChange}
                className={`w-full p-2 border rounded ${errors.country ? 'border-red-500' : 'border-gray-300'}`}
                required
              />
              {renderError('country')}
            </div>
          </div>
        );

      case 6:
        return (
          <div className="w-full">
            <label className="block text-gray-600">Chifa Number</label>
            <input
              type="text"
              name="chifaNumber"
              value={formData.chifaNumber}
              onChange={handleChange}
              className={`w-full p-2 border rounded ${errors.chifaNumber ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="Enter 16 digits"
              maxLength="16"
              required
            />
            <p className="text-sm text-gray-500 mt-1">
              Must be exactly 16 digits
            </p>
            {renderError('chifaNumber')}
          </div>
        );

      case 7:
        return (
          <div className="w-full">
            <label className="block text-gray-600">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`w-full p-2 border rounded ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="your@email.com"
              required
            />
            {renderError('email')}
          </div>
        );

      case 8:
        return (
          <div className="w-full">
            <label className="block text-gray-600">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={`w-full p-2 border rounded ${errors.password ? 'border-red-500' : 'border-gray-300'}`}
              required
            />
            <p className="text-sm text-gray-500 mt-1">
              Must contain at least 8 characters, including uppercase, lowercase, and numbers
            </p>
            {renderError('password')}
          </div>
        );

      case 9:
        return (
          <div className="space-y-4">
            <div className="w-full">
              <label className="block text-gray-600">Account Type</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className={`w-full p-2 border rounded ${errors.role ? 'border-red-500' : 'border-gray-300'}`}
                required
              >
                <option value="">Select role</option>
                <option value="patient">Patient</option>
                <option value="doctor">Doctor</option>
              </select>
              {renderError('role')}
            </div>

            {formData.role === 'doctor' && (
              <>
                <div className="w-full">
                  <label className="block text-gray-600">Specialization</label>
                  <input
                    type="text"
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                    className={`w-full p-2 border rounded ${errors.specialization ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="Cardiology, Pediatrics, etc."
                    required
                  />
                  {renderError('specialization')}
                </div>
                <div className="w-full">
                  <label className="block text-gray-600">Consultation Fee (DZD)</label>
                  <input
                    type="number"
                    name="consultationFee"
                    value={formData.consultationFee}
                    onChange={handleChange}
                    className={`w-full p-2 border rounded ${errors.consultationFee ? 'border-red-500' : 'border-gray-300'}`}
                    min="1"
                    required
                  />
                  {renderError('consultationFee')}
                </div>
              </>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-100">
      <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold text-center text-gray-700 mb-4">Signup</h2>
        <div className="w-full bg-gray-200 h-2 rounded-full mb-4">
          <div
            className={`h-full bg-primary rounded-full transition-all duration-300`}
            style={{ width: `${(step / 9) * 100}%` }}
          ></div>
        </div>
        <form onSubmit={handleSubmit}>
          {renderStepContent()}

          <div className="flex justify-between mt-6">
            {step > 1 && (
              <button 
                type="button" 
                onClick={prevStep} 
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 transition"
              >
                Back
              </button>
            )}
            {step < 9 ? (
              <button 
                type="button" 
                onClick={nextStep} 
                className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition ml-auto"
              >
                Next
              </button>
            ) : (
              <button 
                type="submit" 
                className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 transition ml-auto"
              >
                Create Account
              </button>
            )}
          </div>
          <p className="mt-4 text-center text-gray-600">
            Already have an account?{' '}
            <button 
              type="button"
              onClick={() => navigate('/login')}
              className="text-primary hover:underline focus:outline-none"
            >
              Login here
            </button>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Signup;