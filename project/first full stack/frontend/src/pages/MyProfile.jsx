import React, { useState, useEffect } from "react";
import { Edit, Save, X, User, Phone, Mail, MapPin, Calendar, Hash, Briefcase, DollarSign } from "lucide-react";
import API from '../utils/api2';

const MyProfile = () => {
  const [userData, setUserData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: {
      line1: "",
      line2: "",
    },
    gender: "",
    chifaNumber: "",
    birthDate: "",
    role: "",
    specialization: "",
    consultationFee: ""
  });

  const [isEdit, setIsEdit] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saveStatus, setSaveStatus] = useState(null);

  useEffect(() => {
    // Function to fetch user profile data
    const fetchUserProfile = async () => {
      try {
        setIsLoading(true);
        const userId = localStorage.getItem("_id");
        
        if (!userId) {
          setError("User ID not found. Please login again.");
          setIsLoading(false);
          return;
        }
        
        console.log("Fetching user profile for:", userId);
        
        // Make API call to get user profile
        const response = await API.get(`/users/profile/${userId}`);
        
        if (response.data && response.data.success && response.data.user) {
          const user = response.data.user;
          
          // Format the data for our component
          setUserData({
            firstName: user.firstName || "",
            lastName: user.lastName || "",
            name: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
            email: user.email || "",
            phone: user.phone || "",
            address: {
              line1: user.address?.line1 || "",
              line2: user.address?.line2 || "",
            },
            gender: user.gender || "Male",
            chifaNumber: user.chifaNumber || "",
            birthDate: user.birthDate || "",
            role: user.role || "",
            specialization: user.specialization || "",
            consultationFee: user.consultationFee || ""
          });
        }
      } catch (err) {
        console.error("Failed to fetch user profile:", err);
        setError("Failed to load user profile. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchUserProfile();
  }, []);

  // Function to save updated user profile
  const handleSaveProfile = async () => {
    try {
      setSaveStatus("saving");
      const userId = localStorage.getItem("_id");
      
      if (!userId) {
        setError("User ID not found. Please login again.");
        setSaveStatus("error");
        return;
      }
      
      // Prepare data to send to the backend
      const updateData = {
        firstName: userData.firstName,
        lastName: userData.lastName,
        phone: userData.phone,
        address: {
          street: userData.address.line1, // Map to correct DB field
          state: userData.address.line2 // For simplicity, just use line2 for state
        },
        gender: userData.gender,
        birthDate: userData.birthDate,
        chifaNumber: userData.chifaNumber,
      };
      
      // Add doctor-specific fields if the user is a doctor
      if (userData.role === 'doctor') {
        updateData.specialization = userData.specialization;
        updateData.consultationFee = userData.consultationFee;
      }
      
      // Make API call to update user profile
      const response = await API.put(`/users/profile/${userId}`, updateData);
      
      if (response.data && response.data.success) {
        console.log("Profile updated successfully!");
        setSaveStatus("success");
        
        // Update local data with response data if needed
        if (response.data.user) {
          const user = response.data.user;
          setUserData(prev => ({
            ...prev,
            name: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
          }));
        }
      } else {
        setSaveStatus("error");
        setError("Failed to update profile: " + (response.data?.message || "Unknown error"));
      }
    } catch (err) {
      console.error("Error updating profile:", err);
      setSaveStatus("error");
      setError("Failed to update profile. Please try again later.");
    } finally {
      setIsEdit(false);
      setTimeout(() => setSaveStatus(null), 3000); // Clear status after 3 seconds
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg p-8 shadow-lg">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto"></div>
          <p className="text-gray-600 mt-4 text-center">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error && !userData.email) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full">
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <X size={24} className="text-red-600" />
            </div>
            <p className="text-red-700 mb-4">{error}</p>
            <button 
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const fullName = `${userData.firstName} ${userData.lastName}`.trim();
  const isDoctor = userData.role === 'doctor';

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Status Messages */}
      {saveStatus === "success" && (
        <div className="fixed top-4 left-4 right-4 z-50 bg-green-500 text-white p-4 rounded-lg shadow-lg flex items-center">
          <div className="w-2 h-2 bg-white rounded-full mr-3"></div>
          Profile updated successfully!
        </div>
      )}
      {saveStatus === "error" && (
        <div className="fixed top-4 left-4 right-4 z-50 bg-red-500 text-white p-4 rounded-lg shadow-lg flex items-center">
          <div className="w-2 h-2 bg-white rounded-full mr-3"></div>
          {error || "Failed to update profile. Please try again."}
        </div>
      )}

      {/* Header */}
      <div className="bg-blue-600 text-white pt-12 pb-20 px-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-medium">My Profile</h1>
          {!isEdit && (
            <button 
              onClick={() => setIsEdit(true)}
              className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
            >
              <Edit size={20} />
            </button>
          )}
        </div>
        
        {/* Profile Avatar & Name */}
        <div className="flex items-center">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mr-4">
            <User size={32} className="text-white" />
          </div>
          <div>
            {isEdit ? (
              <div className="space-y-2">
                <input 
                  className="bg-white/20 text-white placeholder-white/70 border-0 rounded-lg px-3 py-2 w-32"
                  type="text"
                  placeholder="First Name"
                  value={userData.firstName}
                  onChange={(e) =>
                    setUserData((prev) => ({ ...prev, firstName: e.target.value }))
                  }
                />
                <input 
                  className="bg-white/20 text-white placeholder-white/70 border-0 rounded-lg px-3 py-2 w-32"
                  type="text"
                  placeholder="Last Name"
                  value={userData.lastName}
                  onChange={(e) =>
                    setUserData((prev) => ({ ...prev, lastName: e.target.value }))
                  }
                />
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-medium">{fullName || "No Name Provided"}</h2>
                {userData.role && (
                  <div className="mt-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      userData.role === 'doctor' 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-green-500 text-white'
                    }`}>
                      {userData.role === 'doctor' ? 'Doctor' : 'Patient'}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Content Cards */}
      <div className="px-4 -mt-8 pb-6 space-y-4">
        
        {/* Contact Information Card */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-medium text-gray-800 mb-4 flex items-center">
            <Phone size={20} className="mr-2 text-blue-600" />
            Contact Information
          </h3>
          
          <div className="space-y-4">
            {/* Email */}
            <div className="flex items-center">
              <Mail size={16} className="text-gray-400 mr-3 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-gray-500">Email</p>
                <p className="text-blue-600">{userData.email}</p>
              </div>
            </div>
            
            {/* Phone */}
            <div className="flex items-center">
              <Phone size={16} className="text-gray-400 mr-3 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-gray-500">Phone</p>
                {isEdit ? (
                  <input 
                    className="bg-gray-50 border-0 rounded-lg px-3 py-2 w-full text-gray-800"
                    type="text"
                    placeholder="Phone number"
                    value={userData.phone}
                    onChange={(e) =>
                      setUserData((prev) => ({ ...prev, phone: e.target.value }))
                    }
                  />
                ) : (
                  <p className="text-blue-400">{userData.phone || "No phone number provided"}</p>
                )}
              </div>
            </div>
            
            {/* Address */}
            <div className="flex items-start">
              <MapPin size={16} className="text-gray-400 mr-3 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <p className="text-sm text-gray-500">Address</p>
                {isEdit ? (
                  <div className="space-y-2">
                    <input 
                      className="bg-gray-50 border-0 rounded-lg px-3 py-2 w-full text-gray-800"
                      placeholder="Street address"
                      onChange={(e) =>
                        setUserData((prev) => ({
                          ...prev,
                          address: { ...prev.address, line1: e.target.value },
                        }))
                      }
                      value={userData.address.line1}
                      type="text"
                    />
                    <input 
                      className="bg-gray-50 border-0 rounded-lg px-3 py-2 w-full text-gray-800"
                      placeholder="City, State, Zip"
                      onChange={(e) =>
                        setUserData((prev) => ({
                          ...prev,
                          address: { ...prev.address, line2: e.target.value },
                        }))
                      }
                      value={userData.address.line2}
                      type="text"
                    />
                  </div>
                ) : (
                  <div className="text-gray-800">
                    {userData.address.line1 ? (
                      <>
                        <p>{userData.address.line1}</p>
                        <p>{userData.address.line2}</p>
                      </>
                    ) : (
                      <p>No address provided</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Personal Information Card */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-medium text-gray-800 mb-4 flex items-center">
            <User size={20} className="mr-2 text-blue-600" />
            Basic Information
          </h3>
          
          <div className="space-y-4">
            {/* Gender */}
            <div className="flex items-center">
              <div className="w-4 h-4 bg-gray-400 rounded-full mr-3 flex-shrink-0"></div>
              <div className="flex-1">
                <p className="text-sm text-gray-500">Gender</p>
                {isEdit ? (
                  <select 
                    className="bg-gray-50 border-0 rounded-lg px-3 py-2 text-gray-800"
                    onChange={(e) =>
                      setUserData((prev) => ({ ...prev, gender: e.target.value }))
                    }
                    value={userData.gender}
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                  </select>
                ) : (
                  <p className="text-gray-600">{userData.gender || "Not specified"}</p>
                )}
              </div>
            </div>
            
            {/* Birth Date */}
            <div className="flex items-center">
              <Calendar size={16} className="text-gray-400 mr-3 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-gray-500">Birth Date</p>
                {isEdit ? (
                  <input 
                    className="bg-gray-50 border-0 rounded-lg px-3 py-2 text-gray-800" 
                    type="date" 
                    onChange={(e) => setUserData((prev) => ({ ...prev, birthDate: e.target.value }))} 
                    value={userData.birthDate} 
                  />
                ) : (
                  <p className="text-gray-600">{userData.birthDate || "Not provided"}</p>
                )}
              </div>
            </div>
            
            {/* Chifa Number */}
            <div className="flex items-center">
              <Hash size={16} className="text-gray-400 mr-3 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-gray-500">Chifa Number</p>
                {isEdit ? (
                  <input 
                    className="bg-gray-50 border-0 rounded-lg px-3 py-2 w-full text-gray-800" 
                    type="text"
                    placeholder="Chifa number"
                    onChange={(e) => setUserData((prev) => ({ ...prev, chifaNumber: e.target.value }))} 
                    value={userData.chifaNumber} 
                  />
                ) : (
                  <p className="text-gray-600">{userData.chifaNumber || "Not provided"}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Professional Information Card (Doctor only) */}
        {isDoctor && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-medium text-gray-800 mb-4 flex items-center">
              <Briefcase size={20} className="mr-2 text-blue-600" />
              Professional Information
            </h3>
            
            <div className="space-y-4">
              {/* Specialization */}
              <div className="flex items-center">
                <Briefcase size={16} className="text-gray-400 mr-3 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm text-gray-500">Specialization</p>
                  {isEdit ? (
                    <input 
                      className="bg-gray-50 border-0 rounded-lg px-3 py-2 w-full text-gray-800" 
                      type="text"
                      placeholder="Your specialization"
                      onChange={(e) => setUserData((prev) => ({ ...prev, specialization: e.target.value }))} 
                      value={userData.specialization} 
                    />
                  ) : (
                    <p className="text-gray-600">{userData.specialization || "Not specified"}</p>
                  )}
                </div>
              </div>
              
              {/* Consultation Fee */}
              <div className="flex items-center">
                <DollarSign size={16} className="text-gray-400 mr-3 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm text-gray-500">Consultation Fee</p>
                  {isEdit ? (
                    <div className="flex items-center">
                      <input 
                        className="bg-gray-50 border-0 rounded-lg px-3 py-2 text-gray-800 flex-1" 
                        type="number"
                        min="0"
                        placeholder="Fee"
                        onChange={(e) => setUserData((prev) => ({ ...prev, consultationFee: e.target.value }))} 
                        value={userData.consultationFee} 
                      />
                      <span className="ml-3 text-gray-600 font-medium">DZD</span>
                    </div>
                  ) : (
                    <p className="text-gray-600">
                      {userData.consultationFee ? `${userData.consultationFee} DZD` : "Not specified"}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      {isEdit && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
          <div className="flex gap-3">
            <button  
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium flex items-center justify-center hover:bg-blue-700 transition-colors disabled:opacity-50" 
              onClick={handleSaveProfile}
              disabled={saveStatus === "saving"}
            >
              <Save size={18} className="mr-2" />
              {saveStatus === "saving" ? "Saving..." : "Save information"}
            </button>
            <button
              className="px-6 bg-gray-100 text-gray-700 py-3 rounded-lg font-medium flex items-center justify-center hover:bg-gray-200 transition-colors"
              onClick={() => setIsEdit(false)}
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyProfile;