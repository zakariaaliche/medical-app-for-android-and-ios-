import { useState, useEffect } from "react";
import { User, Edit2, Save, X, Heart, MapPin } from "lucide-react";

const DoctorProfile = () => {
  const [doctorData, setDoctorData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    birthDate: "",
    gender: "",
    chifaNumber: "",
    specialization: "",
    consultationFee: "",
    address: {
      street: "",
      city: "",
      state: "",
      postalCode: "",
      country: ""
    }
  });
  
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const doctorId = localStorage.getItem("doctorId");

  // Fetch doctor data
  useEffect(() => {
    const fetchDoctorData = async () => {
      try {
        const response = await fetch(`http://localhost:5000/doctor/profile/${doctorId}`);
        const data = await response.json();
        
        if (data.success) {
          setDoctorData({
            ...data.user,
            address: data.user.address || {
              street: "",
              city: "",
              state: "",
              postalCode: "",
              country: ""
            }
          });
          setEditData({
            ...data.user,
            address: data.user.address || {
              street: "",
              city: "",
              state: "",
              postalCode: "",
              country: ""
            }
          });
        } else {
          setError(data.message || "Failed to fetch doctor data");
        }
      } catch (err) {
        setError("Error fetching doctor data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDoctorData();
  }, [doctorId]);

  const handleEditClick = () => {
    setIsEditing(true);
    setEditData({...doctorData});
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({
      ...prev,
      address: {
        ...prev.address,
        [name]: value
      }
    }));
  };

  const handleSave = async () => {
    try {
      const response = await fetch(`http://localhost:5000/doctor/profile/${doctorId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editData)
      });

      const data = await response.json();
      
      if (data.success) {
        setDoctorData(data.user);
        setIsEditing(false);
      } else {
        setError(data.message || "Failed to update profile");
      }
    } catch (err) {
      setError("Error updating profile");
    }
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  if (error) {
    return <div className="flex justify-center items-center h-screen text-red-500">{error}</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Doctor Profile</h1>
        {!isEditing ? (
          <button
            onClick={handleEditClick}
            className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition"
          >
            <Edit2 size={18} />
            Edit Profile
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition"
            >
              <Save size={18} />
              Save
            </button>
            <button
              onClick={handleCancelEdit}
              className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition"
            >
              <X size={18} />
              Cancel
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-50 p-6 rounded-lg">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center">
              <User size={40} className="text-blue-500" />
            </div>
            <div>
              {isEditing ? (
                <>
                  <input
                    type="text"
                    name="firstName"
                    value={editData.firstName}
                    onChange={handleInputChange}
                    className="text-xl font-semibold mb-1 border rounded p-1 w-full"
                  />
                  <input
                    type="text"
                    name="lastName"
                    value={editData.lastName}
                    onChange={handleInputChange}
                    className="text-xl font-semibold border rounded p-1 w-full"
                  />
                </>
              ) : (
                <>
                  <h2 className="text-xl font-semibold">{doctorData.firstName} {doctorData.lastName}</h2>
                  <p className="text-gray-600">{doctorData.specialization}</p>
                </>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-500">Email</label>
              {isEditing ? (
                <input
                  type="email"
                  name="email"
                  value={editData.email}
                  onChange={handleInputChange}
                  className="w-full border rounded p-2 mt-1"
                />
              ) : (
                <p className="mt-1">{doctorData.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500">Phone</label>
              {isEditing ? (
                <input
                  type="tel"
                  name="phone"
                  value={editData.phone}
                  onChange={handleInputChange}
                  className="w-full border rounded p-2 mt-1"
                />
              ) : (
                <p className="mt-1">{doctorData.phone}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500">Birth Date</label>
              {isEditing ? (
                <input
                  type="date"
                  name="birthDate"
                  value={editData.birthDate}
                  onChange={handleInputChange}
                  className="w-full border rounded p-2 mt-1"
                />
              ) : (
                <p className="mt-1">{doctorData.birthDate}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500">Gender</label>
              {isEditing ? (
                <select
                  name="gender"
                  value={editData.gender}
                  onChange={handleInputChange}
                  className="w-full border rounded p-2 mt-1"
                >
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              ) : (
                <p className="mt-1">{doctorData.gender}</p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold mb-4">Professional Information</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">Specialization</label>
                {isEditing ? (
                  <input
                    type="text"
                    name="specialization"
                    value={editData.specialization}
                    onChange={handleInputChange}
                    className="w-full border rounded p-2 mt-1"
                  />
                ) : (
                  <p className="mt-1">{doctorData.specialization}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">CHIFA Number</label>
                {isEditing ? (
                  <input
                    type="text"
                    name="chifaNumber"
                    value={editData.chifaNumber}
                    onChange={handleInputChange}
                    className="w-full border rounded p-2 mt-1"
                  />
                ) : (
                  <p className="mt-1">{doctorData.chifaNumber}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">Consultation Fee (DZD)</label>
                {isEditing ? (
                  <input
                    type="number"
                    name="consultationFee"
                    value={editData.consultationFee}
                    onChange={handleInputChange}
                    className="w-full border rounded p-2 mt-1"
                    min="0"
                  />
                ) : (
                  <p className="mt-1">{doctorData.consultationFee}</p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <MapPin size={18} className="text-blue-500" />
              Address
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">Street</label>
                {isEditing ? (
                  <input
                    type="text"
                    name="street"
                    value={editData.address.street}
                    onChange={handleAddressChange}
                    className="w-full border rounded p-2 mt-1"
                  />
                ) : (
                  <p className="mt-1">{doctorData.address.street}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500">City</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="city"
                      value={editData.address.city}
                      onChange={handleAddressChange}
                      className="w-full border rounded p-2 mt-1"
                    />
                  ) : (
                    <p className="mt-1">{doctorData.address.city}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-500">State</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="state"
                      value={editData.address.state}
                      onChange={handleAddressChange}
                      className="w-full border rounded p-2 mt-1"
                    />
                  ) : (
                    <p className="mt-1">{doctorData.address.state}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500">Postal Code</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="postalCode"
                      value={editData.address.postalCode}
                      onChange={handleAddressChange}
                      className="w-full border rounded p-2 mt-1"
                    />
                  ) : (
                    <p className="mt-1">{doctorData.address.postalCode}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-500">Country</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="country"
                      value={editData.address.country}
                      onChange={handleAddressChange}
                      className="w-full border rounded p-2 mt-1"
                    />
                  ) : (
                    <p className="mt-1">{doctorData.address.country}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorProfile;