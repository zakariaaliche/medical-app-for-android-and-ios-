import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, MapPin, Star, Clock, X, Calendar, Upload, FileText, Trash2, AlertCircle } from 'lucide-react';
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api';

const DoctorResultsPage = () => {
  // State initialization
  const location = useLocation();
  const navigate = useNavigate();
  const { doctors: initialDoctors = [] } = location.state || {};
  const fileInputRef = useRef(null);

  const [doctors, setDoctors] = useState(initialDoctors);
  const [filteredDoctors, setFilteredDoctors] = useState(initialDoctors);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [center, setCenter] = useState({ lat: 36.7525, lng: 3.042 });
  const [zoom, setZoom] = useState(12);
  const [showBookingPanel, setShowBookingPanel] = useState(false);
  const [appointment, setAppointment] = useState({ date: '', time: '', notes: '' });
  const [availableSlots, setAvailableSlots] = useState({});
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [mapError, setMapError] = useState(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [doctorSchedule, setDoctorSchedule] = useState([]);
  const [userInfo, setUserInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Check user authentication and role on component mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userJson = localStorage.getItem('user');
    
    if (token && userJson) {
      try {
        const userData = JSON.parse(userJson);
        setUserInfo(userData);
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
    
    setIsLoading(false);
  }, []);

  // Initialize doctors data
  useEffect(() => {
    if (initialDoctors.length > 0) {
      setDoctors(initialDoctors);
      setFilteredDoctors(initialDoctors);
      if (initialDoctors[0]?.address?.coordinates) {
        setCenter(initialDoctors[0].address.coordinates);
      }
    }
  }, [initialDoctors]);

  // Filter doctors
  useEffect(() => {
    const filtered = doctors.filter(doctor => {
  const query = searchQuery.toLowerCase();
  return (
    doctor.firstName.toLowerCase().includes(query) ||
    doctor.lastName.toLowerCase().includes(query) ||
    doctor.specialization.toLowerCase().includes(query) ||
    (doctor.address?.city && doctor.address.city.toLowerCase().includes(query)) ||
    (doctor.address?.state && doctor.address.state.toLowerCase().includes(query)) ||
    (doctor.address?.street && doctor.address.street.toLowerCase().includes(query))
  );
});
    setFilteredDoctors(filtered);
  }, [searchQuery, doctors]);

  // Fetch doctor schedule when a doctor is selected
  useEffect(() => {
    if (selectedDoctor) {
      fetchDoctorSchedule(selectedDoctor.id);
    }
  }, [selectedDoctor]);

  const fetchDoctorSchedule = (doctorId) => {
    setIsLoadingSlots(true);
    setAvailableSlots({}); // Clear previous slots while loading
    setSelectedDate(''); // Reset selected date
    setSelectedTime(''); // Reset selected time
    
    fetch(`http://localhost:5000/doctors/${doctorId}/schedule`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    })
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch doctor schedule');
        }
        return response.json();
      })
      .then(data => {
        setDoctorSchedule(data);
        generateAvailableDates(data);
      })
      .catch(error => {
        console.error('Error fetching doctor schedule:', error);
        setError('doctorUnavailable');
      })
      .finally(() => {
        setIsLoadingSlots(false);
      });
  };

  const generateAvailableDates = (schedule) => {
    const availableSlots = {};
    
    schedule.forEach(daySchedule => {
      if (!daySchedule.available_slots_by_date) return;
      
      Object.entries(daySchedule.available_slots_by_date).forEach(([date, slots]) => {
        if (!availableSlots[date]) {
          availableSlots[date] = [];
        }
        
        // Add only new, valid slots
        slots.forEach(slot => {
          if (!availableSlots[date].includes(slot)) {
            availableSlots[date].push(slot);
          }
        });
      });
    });
    
    // Sort slots chronologically
    Object.keys(availableSlots).forEach(date => {
      availableSlots[date].sort((a, b) => {
        const [aH, aM] = a.split(':').map(Number);
        const [bH, bM] = b.split(':').map(Number);
        return aH - bH || aM - bM;
      });
    });
    
    setAvailableSlots(availableSlots);
  };

  const handleDoctorSelect = (doctor) => {
    setSelectedDoctor(doctor);
    if (doctor.address?.coordinates) {
      setCenter(doctor.address.coordinates);
      setZoom(15);
    }
  };

  const handleBookAppointment = (doctor) => {
    setSelectedDoctor(doctor);
    setShowBookingPanel(true);
    setBookingSuccess(false); // Reset success state when opening booking panel
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFiles(prevFiles => [...prevFiles, ...Array.from(e.dataTransfer.files)]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFiles(prevFiles => [...prevFiles, ...Array.from(e.target.files)]);
    }
  };

  const removeFile = (indexToRemove) => {
    setFiles(files.filter((_, index) => index !== indexToRemove));
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setSelectedTime('');
  };

  const handleTimeSelect = (time) => {
    setSelectedTime(time);
  };

  const getFileIcon = (fileName) => {
    const extension = fileName.split('.').pop().toLowerCase();
    switch (extension) {
      case 'pdf':
        return <div className="bg-red-100 p-2 rounded-md"><FileText size={20} className="text-red-500" /></div>;
      case 'doc':
      case 'docx':
        return <div className="bg-blue-100 p-2 rounded-md"><FileText size={20} className="text-blue-500" /></div>;
      case 'jpg':
      case 'jpeg':
      case 'png':
        return <div className="bg-green-100 p-2 rounded-md"><FileText size={20} className="text-green-500" /></div>;
      default:
        return <div className="bg-gray-100 p-2 rounded-md"><FileText size={20} className="text-gray-500" /></div>;
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    else return (bytes / 1048576).toFixed(1) + ' MB';
  };

  const formatDateForDisplay = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const isDateDisabled = (date) => {
    return !availableSlots[date] || availableSlots[date].length === 0;
  };

  const getDayOfWeek = (dateString) => {
    const date = new Date(dateString);
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return daysOfWeek[date.getDay()];
  };

  const formatAddress = (address) => {
    if (!address) return 'Address not available';
    return [address.street, address.city, address.state].filter(Boolean).join(', ');
  };
  
  // Add this new function right here
  const formatCompactAddress = (address) => {
    if (!address) return 'Location not specified';
    
    const parts = [];
    if (address.street) parts.push(address.street);
    if (address.city) parts.push(address.city);
    if (address.state) parts.push(address.state);
    
    if (parts.length === 0) return 'Location not specified';
    
    // For compact display, show all parts but truncate if too long
    const fullAddress = parts.join(', ');
    return fullAddress.length > 40 ? fullAddress.substring(0, 37) + '...' : fullAddress;
  };
  const handleSubmitAppointment = (e) => {
  e.preventDefault();

  if (!userInfo || userInfo.role !== 'patient') {
    alert("Only patients can book appointments.");
    return;
  }

  if (!selectedDoctor) {
    alert("Please select a doctor.");
    return;
  }

  if (!selectedDate || !selectedTime) {
    alert('Please select date and time');
    return;
  }

  const appointmentData = {
    doctorId: selectedDoctor.id,
    userId: userInfo._id,
    appointmentDate: selectedDate,
    appointmentTime: selectedTime,
    notes: appointment.notes
  };

  const formData = new FormData();
  formData.append('appointmentData', JSON.stringify(appointmentData));

  files.forEach(file => {
    formData.append('files', file);
  });

  setIsSubmitting(true);

  fetch('http://localhost:5000/appointments', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
    body: formData,
  })
    .then((response) => {
      if (!response.ok) {
        return response.json().then(err => { throw err; });
      }
      return response.json();
    })
    .then((data) => {
      console.log('Appointment booked:', data);
      setBookingSuccess(true);
      setFiles([]);
      setSelectedDate('');
      setSelectedTime('');
      setAppointment({ date: '', time: '', notes: '' });
    })
    .catch((error) => {
      console.error('Error submitting appointment:', error);
      if (error.message === "An appointment already exists with this doctor at the specified date and time") {
        alert('⚠️ This doctor already has an appointment at the selected date and time,Book another');
      } else {
        alert('You are banned.');
      }
    })
    .finally(() => {
      setIsSubmitting(false);
    });
};

  const renderErrorMessage = () => {
    switch (error) {
      case 'notLoggedIn':
        return (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
            <AlertCircle className="mx-auto h-12 w-12 text-yellow-500 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Login Required</h3>
            <p className="text-gray-600">You must be logged in as a patient to view this page.</p>
          </div>
        );
      case 'isDoctor':
        return (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Access Denied</h3>
            <p className="text-gray-600">Doctors are not allowed to book appointments.</p>
          </div>
        );
      case 'fetchError':
        return (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
            <AlertCircle className="mx-auto h-12 w-12 text-gray-500 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Something went wrong</h3>
            <p className="text-gray-600">We couldn't retrieve your user information. Please refresh or try again later.</p>
          </div>
        );
      case 'doctorUnavailable':
        return (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-20 flex items-center justify-center">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <div className="flex flex-col items-center text-center">
                <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Doctor Unavailable</h3>
                <p className="text-gray-600 mb-4">
                  The doctor is currently out of service or unavailable for appointments. 
                  Please try again later or select another doctor.
                </p>
                <button
                  onClick={() => setError(null)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const renderSuccessMessage = () => {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-20 flex items-center justify-center">
        <div className="bg-white rounded-lg p-6 max-w-md w-full">
          <div className="flex flex-col items-center text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
              <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Appointment Booked Successfully!</h3>
            <p className="text-gray-600 mb-4">
              Your appointment with Dr. {selectedDoctor.firstName} {selectedDoctor.lastName} has been confirmed.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setBookingSuccess(false);
                  setShowBookingPanel(false);
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error && error !== 'doctorUnavailable') {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <h2 className="text-2xl font-bold text-center mb-6">Doctor Search Results</h2>
        {renderErrorMessage()}
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm py-3 px-4">
        <div className="max-w-7xl mx-auto flex items-center">
          <h1 className="text-xl font-bold text-blue-600">Find Doctors</h1>
          <form onSubmit={(e) => e.preventDefault()} className="flex-1 mx-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Search doctors, specialties, locations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </form>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>
        {/* Doctors List */}
        <div className="w-full md:w-96 bg-white overflow-y-auto">
          <div className="p-4">
            <h2 className="text-lg font-semibold">
              {filteredDoctors.length} {filteredDoctors.length === 1 ? 'Doctor' : 'Doctors'} Found
            </h2>
            <div className="mt-4 space-y-3">
              {filteredDoctors.map((doctor, index) => (
                <div 
                  key={index}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedDoctor?.id === doctor.id ? 'border-blue-300 bg-blue-50' : 'border-gray-200 hover:border-blue-200'
                  }`}
                  onClick={() => handleDoctorSelect(doctor)}
                >
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                      {doctor.firstName.charAt(0)}{doctor.lastName.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium">
                        Dr. {doctor.firstName} {doctor.lastName}
                      </h3>
                      <p className="text-sm text-gray-600">{doctor.specialization}</p>
                      <div className="mt-1 flex items-center text-sm text-gray-500">
                        <MapPin className="flex-shrink-0 mr-1 h-4 w-4" />
                        <span>{formatCompactAddress(doctor.address)}</span>
                      </div>
                      <div className="mt-2 flex items-center text-xs">
                        <Star className="h-3 w-3 text-yellow-500" />
                        <span className="ml-1">4.8</span>
                        <span className="mx-1">•</span>
                        <Clock className="h-3 w-3 text-gray-400" />
                        <span className="ml-1">40 min away</span>
                      </div>
                    </div>
                  </div>
                  <button
  className={`mt-2 w-full py-1 text-sm rounded-md ${
    !userInfo || userInfo.role !== 'patient' 
      ? 'bg-gray-400 text-white cursor-not-allowed' 
      : 'bg-blue-600 text-white hover:bg-blue-700'
  }`}
  onClick={(e) => {
    e.stopPropagation();
    if (!userInfo) {
      alert('Please log in as a patient to book appointments');
      return;
    }
    if (userInfo.role !== 'patient') {
      alert('Only patients can book appointments');
      return;
    }
    handleBookAppointment(doctor);
  }}
  disabled={isLoadingSlots}
>
  {isLoadingSlots ? 'Loading...' : 
   !userInfo ? 'Login to Book' :
   userInfo.role !== 'patient' ? 'Patient Only' : 'Book Now'}
</button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Map Area */}
        <div className="hidden md:flex flex-1 relative bg-gray-100">
          {mapError ? (
            <div className="absolute inset-0 flex items-center justify-center z-10 bg-white">
              <div className="text-center p-6 max-w-md">
                <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Map Error</h3>
                <p className="text-gray-600 mb-4">{mapError}</p>
                <button 
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
                >
                  Reload Page
                </button>
              </div>
            </div>
          ) : (
            <LoadScript
              googleMapsApiKey="AIzaSyAahUCPrc0iUQHlSLylcnThTWP2OpGm0XA"
              onError={() => setMapError("Failed to load Google Maps. Please check your internet connection.")}
              onLoad={() => setIsMapLoaded(true)}
            >
              {isMapLoaded && (
                <GoogleMap
                  mapContainerClassName="w-full h-full"
                  center={center}
                  zoom={zoom}
                  options={{
                    streetViewControl: false,
                    mapTypeControl: false,
                    fullscreenControl: false
                  }}
                >
                  {filteredDoctors.map((doctor, index) => (
                    doctor.address?.coordinates && (
                      <Marker
                        key={index}
                        position={doctor.address.coordinates}
                        onClick={() => handleDoctorSelect(doctor)}
                        icon={{
                          url: `https://maps.google.com/mapfiles/ms/icons/${
                            selectedDoctor?.id === doctor.id ? 'red-dot' : 'blue-dot'
                          }.png`,
                          scaledSize: new window.google.maps.Size(32, 32)
                        }}
                      />
                    )
                  ))}

                  {selectedDoctor && selectedDoctor.address?.coordinates && (
                    <InfoWindow
                      position={selectedDoctor.address.coordinates}
                      onCloseClick={() => setSelectedDoctor(null)}
                    >
                      <div className="p-2">
                        <h3 className="font-medium text-sm">
                          Dr. {selectedDoctor.firstName} {selectedDoctor.lastName}
                        </h3>
                        <p className="text-xs">{selectedDoctor.specialization}</p>
                        <button
  className={`mt-1 px-2 py-1 text-xs rounded ${
    !userInfo || userInfo.role !== 'patient'
      ? 'bg-gray-400 text-white cursor-not-allowed'
      : 'bg-blue-600 text-white hover:bg-blue-700'
  }`}
  onClick={() => {
    if (!userInfo) {
      alert('Please log in as a patient to book appointments');
      return;
    }
    if (userInfo.role !== 'patient') {
      alert('Only patients can book appointments');
      return;
    }
    handleBookAppointment(selectedDoctor);
  }}
>
  {!userInfo ? 'Login to Book' :
   userInfo.role !== 'patient' ? 'Patient Only' : 'Book Appointment'}
</button>

                      </div>
                    </InfoWindow>
                  )}
                </GoogleMap>
              )}
            </LoadScript>
          )}
        </div>
      </div>

      {/* Booking Panel */}
      {showBookingPanel && selectedDoctor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-10 flex justify-end">
          <div className="bg-white w-full max-w-md h-full overflow-y-auto">
            <div className="p-4 border-b">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Book Appointment</h2>
                <button onClick={() => setShowBookingPanel(false)}>
                  <X className="text-gray-500" />
                </button>
              </div>
            </div>

            <div className="p-4">
              <div className="flex items-center space-x-4 mb-6">
                <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold text-xl">
                  {selectedDoctor.firstName.charAt(0)}{selectedDoctor.lastName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-medium">
                    Dr. {selectedDoctor.firstName} {selectedDoctor.lastName}
                  </h3>
                  <p className="text-gray-600">{selectedDoctor.specialization}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {formatAddress(selectedDoctor.address)}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmitAppointment}>
                {/* Doctor Schedule */}
                {doctorSchedule.length > 0 && (
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-100 rounded-md">
                    <h4 className="text-sm font-medium text-blue-700 mb-2">Doctor's Schedule</h4>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {doctorSchedule.map((schedule, index) => (
                        <div key={index} className="flex items-center">
                          <span className="font-medium capitalize">{schedule.day}:</span>
                          <span className="ml-2">
                            {schedule.start_time} - {schedule.end_time}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Date Selection */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Date
                  </label>
                  {isLoadingSlots ? (
                    <div className="flex justify-center items-center py-6">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                      <span className="ml-2 text-gray-600">Loading schedule...</span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2">
                      {Object.keys(availableSlots).map(date => {
                        const isDisabled = isDateDisabled(date);
                        return (
                          <button
                            key={date}
                            type="button"
                            className={`py-2 px-3 rounded-md text-sm ${
                              selectedDate === date 
                                ? 'bg-blue-600 text-white' 
                                : isDisabled 
                                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                  : 'bg-white border border-gray-300 hover:bg-gray-50'
                            }`}
                            onClick={() => !isDisabled && handleDateSelect(date)}
                            disabled={isDisabled}
                          >
                            {formatDateForDisplay(date)}
                            <span className="block text-xs mt-1">
                              {getDayOfWeek(date)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Time Slot Selection */}
                {selectedDate && (
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Available Times for {formatDateForDisplay(selectedDate)}
                    </label>
                    {isLoadingSlots ? (
                      <div className="flex justify-center items-center py-4">
                        <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500"></div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        {availableSlots[selectedDate]?.length > 0 ? (
                          availableSlots[selectedDate].map(time => (
                            <button
                              key={time}
                              type="button"
                              className={`py-2 px-3 rounded-md text-sm ${
                                selectedTime === time ? 'bg-blue-600 text-white' : 'bg-gray-100 hover:bg-gray-200'
                              }`}
                              onClick={() => handleTimeSelect(time)}
                            >
                              {time}
                            </button>
                          ))
                        ) : (
                          <p className="text-gray-500 text-sm col-span-3">No available time slots for this date</p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Notes */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes (Optional)
                  </label>
                  <textarea
                    className="w-full p-2 border border-gray-300 rounded-md"
                    rows="3"
                    placeholder="Any symptoms or special requests..."
                    value={appointment.notes}
                    onChange={(e) => setAppointment({...appointment, notes: e.target.value})}
                  />
                </div>

                {/* File Upload */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Medical Documents (Optional)
                  </label>
                  
                  <div 
                    className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all ${
                      dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400"
                    }`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={triggerFileInput}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      name="files"
                      multiple
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    
                    <div className="flex flex-col items-center justify-center">
                      <Upload className="h-10 w-10 text-gray-400" />
                      <p className="mt-2 text-sm font-medium text-gray-700">
                        Drag and drop your files here, or <span className="text-blue-500">browse</span>
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Upload any relevant medical documents, test results, or images
                      </p>
                    </div>
                  </div>

                  {files.length > 0 && (
                    <div className="bg-gray-50 rounded-lg p-4 mt-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-medium text-gray-700">Uploaded Files ({files.length})</h4>
                        <button 
                          type="button"
                          className="text-xs text-red-500 hover:text-red-700" 
                          onClick={(e) => {
                            e.stopPropagation();
                            setFiles([]);
                          }}
                        >
                          Remove All
                        </button>
                      </div>
                      
                      <div className="space-y-2 max-h-48 overflow-auto">
                        {files.map((file, index) => (
                          <div key={index} className="flex items-center justify-between bg-white p-2 rounded-md">
                            <div className="flex items-center space-x-3">
                              {getFileIcon(file.name)}
                              <div className="flex flex-col">
                                <p className="text-sm font-medium text-gray-700 truncate max-w-xs">{file.name}</p>
                                <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                              </div>
                            </div>
                            <button
                              type="button"
                              className="text-gray-400 hover:text-red-500"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeFile(index);
                              }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || !selectedDate || !selectedTime || isLoadingSlots}
                  className={`w-full py-3 px-4 rounded-md text-white font-medium ${
                    isSubmitting || !selectedDate || !selectedTime || isLoadingSlots ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {isSubmitting ? 'Processing...' : 'Confirm Appointment'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Render success message */}
      {bookingSuccess && renderSuccessMessage()}

      {/* Render error message (including doctor unavailable dialog) */}
      {error && renderErrorMessage()}
    </div>
  );
};

export default DoctorResultsPage;