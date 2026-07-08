import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { X, Upload, FileText, Trash2, Calendar } from 'lucide-react';

const SearchResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { doctors } = location.state || {};
  const fileInputRef = useRef(null);

  const [appointment, setAppointment] = useState({
    appointmentDate: '',
    appointmentTime: '',
    notes: ''
  });

  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedDoctorIndex, setSelectedDoctorIndex] = useState(null);
  const [availableSlots, setAvailableSlots] = useState({});
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
  const [doctorSchedule, setDoctorSchedule] = useState([]);

  // Fetch doctor schedule when a doctor is selected
  useEffect(() => {
    if (selectedDoctorIndex !== null) {
      const selectedDoctor = doctors[selectedDoctorIndex];
      fetchDoctorSchedule(selectedDoctor.id);
    }
  }, [selectedDoctorIndex]);

  // Update appointment data when date or time slot changes
  useEffect(() => {
    if (selectedDate && selectedTimeSlot) {
      setAppointment({
        ...appointment,
        appointmentDate: selectedDate,
        appointmentTime: selectedTimeSlot
      });
    }
  }, [selectedDate, selectedTimeSlot]);

  // Fetch doctor's schedule from backend
  const fetchDoctorSchedule = (doctorId) => {
    setIsLoadingSlots(true);
    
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
        setIsLoadingSlots(false);
      })
      .catch(error => {
        console.error('Error fetching doctor schedule:', error);
        alert('Could not load doctor schedule. Please try again later.');
        setIsLoadingSlots(false);
      });
  };

  // Generate available dates based on doctor's schedule
  const generateAvailableDates = (schedule) => {
    const result = {};
    const today = new Date();
    const daysOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    
    // Generate slots for the next 30 days
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      const dateString = date.toISOString().split('T')[0];
      const dayOfWeek = daysOfWeek[date.getDay()].toLowerCase();
      
      // Check if doctor works on this day of the week
      const daySchedule = schedule.find(s => s.day.toLowerCase() === dayOfWeek);
      
      if (daySchedule) {
        // If doctor works on this day, generate time slots
        const timeSlots = generateTimeSlots(daySchedule.start_time, daySchedule.end_time);
        result[dateString] = timeSlots;
      } else {
        // If doctor doesn't work on this day, set empty slots
        result[dateString] = [];
      }
    }
    
    setAvailableSlots(result);
  };

  // Generate time slots for a specific schedule
  const generateTimeSlots = (startTime, endTime) => {
    const timeSlots = [];
    const start = convertTimeToMinutes(startTime);
    const end = convertTimeToMinutes(endTime);
    
    // Generate slots with 30-minute intervals
    for (let minutes = start; minutes < end; minutes += 30) {
      timeSlots.push(convertMinutesToTime(minutes));
    }
    
    return timeSlots;
  };

  // Helper functions for time conversion
  const convertTimeToMinutes = (timeString) => {
    const [hours, minutes] = timeString.split(':').map(Number);
    return hours * 60 + minutes;
  };

  const convertMinutesToTime = (totalMinutes) => {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setAppointment({
      ...appointment,
      [name]: value,
    });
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

  const handleDateSelection = (date) => {
    setSelectedDate(date);
    setSelectedTimeSlot(''); // Reset time slot when date changes
  };

  const handleTimeSlotSelection = (timeSlot) => {
    setSelectedTimeSlot(timeSlot);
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

  // Check if a date should be disabled (no available slots)
  const isDateDisabled = (date) => {
    return !availableSlots[date] || availableSlots[date].length === 0;
  };

  // Get day of week from date string
  const getDayOfWeek = (dateString) => {
    const date = new Date(dateString);
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return daysOfWeek[date.getDay()];
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (selectedDoctorIndex === null) {
      alert("Please select a doctor.");
      return;
    }

    if (!selectedDate || !selectedTimeSlot) {
      alert("Please select both date and time for your appointment.");
      return;
    }

    const selectedDoctor = doctors[selectedDoctorIndex];
    const userId = localStorage.getItem('userId');
    const appointmentData = {
      ...appointment,
      doctorId: selectedDoctor.id,
      userId: userId,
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
          throw new Error('Failed to submit appointment');
        }
        return response.json();
      })
      .then((data) => {
        console.log('Appointment submission response:', data);
        setAppointment({
          appointmentDate: '',
          appointmentTime: '',
          notes: ''
        });
        setSelectedDate('');
        setSelectedTimeSlot('');
        setFiles([]);
        alert('Your appointment has been submitted!');
        navigate('/appointment-confirmation');
      })
      .catch((error) => {
        console.error('Error submitting appointment:', error);
        alert('There was an error submitting your appointment.');
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h2 className="text-2xl font-bold text-center mb-6">Search Results</h2>

      {doctors && doctors.length > 0 ? (
        <div className="space-y-6">
          {doctors.map((doctor, index) => (
            <div key={index} className="doctor-card p-6 border border-gray-200 rounded-lg shadow-sm bg-white hover:shadow-md transition-shadow duration-200">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-semibold text-gray-800">{doctor.firstName} {doctor.lastName}</h3>
                  <p className="text-sm text-gray-600 mt-1">{doctor.specialization}</p>
                  <p className="text-sm font-medium text-gray-700 mt-1">Consultation Fee: {doctor.consultationFee} DZD</p>
                </div>
                <button
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    selectedDoctorIndex === index 
                      ? "bg-blue-100 text-blue-600 hover:bg-blue-200" 
                      : "bg-blue-500 text-white hover:bg-blue-600"
                  }`}
                  onClick={() => setSelectedDoctorIndex(selectedDoctorIndex === index ? null : index)}
                >
                  {selectedDoctorIndex === index ? 'Cancel' : 'Book Appointment'}
                </button>
              </div>

              {selectedDoctorIndex === index && (
                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center mb-4">
                      <Calendar className="text-blue-500 mr-2" size={20} />
                      <h3 className="text-lg font-medium">Select Appointment Time</h3>
                    </div>

                    {isLoadingSlots ? (
                      <div className="flex justify-center items-center py-8">
                        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
                      </div>
                    ) : (
                      <div>
                        {/* Schedule information */}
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

                        {/* Date selection */}
                        <div className="mb-4">
                          <h4 className="text-sm font-medium text-gray-700 mb-2">Available Dates</h4>
                          <div className="flex flex-wrap gap-2">
                            {Object.keys(availableSlots).map((date) => {
                              const isDisabled = isDateDisabled(date);
                              return (
                                <button
                                  key={date}
                                  type="button"
                                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                    selectedDate === date
                                      ? "bg-blue-500 text-white" 
                                      : isDisabled
                                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                        : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                                  }`}
                                  onClick={() => !isDisabled && handleDateSelection(date)}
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
                        </div>

                        {/* Time slot selection */}
                        {selectedDate && (
                          <div>
                            <h4 className="text-sm font-medium text-gray-700 mb-2">Available Time Slots for {formatDateForDisplay(selectedDate)}</h4>
                            <div className="flex flex-wrap gap-2">
                              {availableSlots[selectedDate] && availableSlots[selectedDate].length > 0 ? (
                                availableSlots[selectedDate].map((timeSlot) => (
                                  <button
                                    key={timeSlot}
                                    type="button"
                                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                      selectedTimeSlot === timeSlot
                                        ? "bg-blue-500 text-white" 
                                        : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                                    }`}
                                    onClick={() => handleTimeSlotSelection(timeSlot)}
                                  >
                                    {timeSlot}
                                  </button>
                                ))
                              ) : (
                                <p className="text-gray-500 italic">No available time slots for this date.</p>
                              )}
                            </div>
                          </div>
                        )}

                        {selectedDate && selectedTimeSlot && (
                          <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-md">
                            <p className="text-sm text-blue-700 font-medium">
                              Selected appointment: {formatDateForDisplay(selectedDate)} at {selectedTimeSlot}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">Additional Notes</label>
                    <textarea
                      name="notes"
                      value={appointment.notes}
                      onChange={handleInputChange}
                      rows="4"
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      placeholder="Describe your symptoms or reason for visit..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Medical Documents</label>
                    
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
                    className={`w-full py-3 px-4 rounded-md text-white font-medium text-sm transition-colors ${
                      isSubmitting || !selectedDate || !selectedTimeSlot
                        ? "bg-blue-400 cursor-not-allowed" 
                        : "bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    }`}
                    disabled={isSubmitting || !selectedDate || !selectedTimeSlot}
                  >
                    {isSubmitting ? 'Processing...' : 'Confirm Appointment'}
                  </button>
                </form>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-600">No doctors found based on your search query.</p>
          <button 
            onClick={() => navigate(-1)}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 text-sm"
          >
            Back to Search
          </button>
        </div>
      )}
    </div>
  );
};

export default SearchResults;