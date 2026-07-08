import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../utils/api2";

const AllAppointmentsView = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [upcomingCount, setUpcomingCount] = useState(0);
  const [historyCount, setHistoryCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [activeTab, setActiveTab] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelError, setCancelError] = useState(null);
  const [banStatus, setBanStatus] = useState([]);
  const [blacklistStatus, setBlacklistStatus] = useState([]);

  const fetchAllAppointments = async () => {
    try {
      setLoading(true);
      const userId = localStorage.getItem("_id");

      if (!userId) {
        setError("User ID not found. Please login again.");
        setLoading(false);
        return;
      }

      await fetchBanStatus(userId);
      await fetchBlacklistStatus(userId);

      const response = await API.get(`/appointments/all/user/${userId}`);

      if (response.data && response.data.appointments) {
        setAppointments(response.data.appointments);
        setUpcomingCount(response.data.upcoming_count || 0);
        setHistoryCount(response.data.history_count || 0);
        setPendingCount(response.data.pending_count || 0);
      } else {
        setAppointments([]);
      }
    } catch (err) {
      console.error("Failed to fetch appointments:", err);
      setError("Failed to load appointments. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const fetchBanStatus = async (userId) => {
    try {
      const response = await API.get(`/banlist/check/${userId}`);
      if (response.data && response.data.banned) {
        setBanStatus(response.data.banInfo || []);
      } else {
        setBanStatus([]);
      }
    } catch (err) {
      console.error("Failed to fetch ban status:", err);
      setBanStatus([]);
    }
  };

  const fetchBlacklistStatus = async (userId) => {
    try {
      const response = await API.get(`/blacklist/check/${userId}`);
      if (response.data && response.data.blacklisted) {
        setBlacklistStatus(response.data.blacklistInfo || []);
      } else {
        setBlacklistStatus([]);
      }
    } catch (err) {
      console.error("Failed to fetch blacklist status:", err);
      setBlacklistStatus([]);
    }
  };

  useEffect(() => {
    fetchAllAppointments();
  }, []);

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const handleCancelAppointment = async (appointmentId) => {
    if (!confirm("Are you sure you want to cancel this appointment?")) {
      return;
    }
    
    setCancelLoading(true);
    setCancelError(null);
    
    try {
      const response = await API.post(`/appointments/cancel/${appointmentId}`);
      
      if (response.data && response.data.success) {
        fetchAllAppointments();
      } else {
        setCancelError("Failed to cancel appointment. Please try again.");
      }
    } catch (err) {
      console.error("Error cancelling appointment:", err);
      setCancelError(err.response?.data?.message || "An error occurred while cancelling the appointment");
    } finally {
      setCancelLoading(false);
    }
  };

  const handleFileDownload = async (filePath) => {
    try {
      const response = await API.get(`/files/download?filePath=${encodeURIComponent(filePath)}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      const fileName = filePath.split('/').pop();
      link.setAttribute('download', fileName);
      
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error downloading file:", err);
      alert("Failed to download file. Please try again.");
    }
  };

  const filteredAppointments = appointments.filter((appointment) => {
    if (activeTab === "all") return true;
    if (activeTab === "upcoming") return appointment.type === "upcoming";
    if (activeTab === "history") return appointment.type === "history";
    if (activeTab === "pending") return appointment.status?.toLowerCase().includes("pending");
    if (activeTab === "banStatus") return false;
    return true;
  });

  const StatusBadge = ({ status, type }) => {
    let colorClass = "";

    if (status?.toLowerCase().includes("pending")) {
      colorClass = "bg-amber-100 text-amber-800 border border-amber-200";
    } else if (type === "upcoming") {
      colorClass = "bg-blue-100 text-blue-800 border border-blue-200";
    } else if (status?.toLowerCase() === "completed") {
      colorClass = "bg-green-100 text-green-800 border border-green-200";
    } else if (status?.toLowerCase() === "cancelled") {
      colorClass = "bg-red-100 text-red-800 border border-red-200";
    } else {
      colorClass = "bg-gray-100 text-gray-800 border border-gray-200";
    }

    const displayStatus = type === "upcoming" ? "Ready Today" : status;

    return (
      <div className={`px-3 py-1.5 rounded-full text-xs font-medium ${colorClass} shadow-sm`}>
        {displayStatus}
      </div>
    );
  };

  const FileDisplay = ({ files }) => {
    if (!files || files.length === 0) {
      return null;
    }

    return (
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center mb-3">
          <svg className="w-5 h-5 text-gray-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
          </svg>
          <h4 className="text-sm font-medium text-gray-700">Attached Files</h4>
        </div>
        <div className="space-y-2">
          {files.map((filePath, index) => {
            const fileName = filePath.split('/').pop();
            const fileExt = fileName.split('.').pop().toLowerCase();
            
            let fileIcon;
            let iconBg;
            if (['jpg', 'jpeg', 'png', 'gif'].includes(fileExt)) {
              iconBg = "bg-blue-500";
              fileIcon = (
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              );
            } else if (['pdf'].includes(fileExt)) {
              iconBg = "bg-red-500";
              fileIcon = (
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              );
            } else if (['doc', 'docx'].includes(fileExt)) {
              iconBg = "bg-blue-600";
              fileIcon = (
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              );
            } else {
              iconBg = "bg-gray-500";
              fileIcon = (
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              );
            }
            
            return (
              <div 
                key={index} 
                className="flex items-center bg-white p-3 rounded-lg shadow-sm hover:shadow-md cursor-pointer transition-all duration-200 border border-gray-200"
                onClick={() => handleFileDownload(filePath)}
              >
                <div className={`p-2 rounded-full ${iconBg} mr-3`}>
                  {fileIcon}
                </div>
                <span className="text-sm text-gray-700 truncate flex-1 font-medium">{fileName}</span>
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const BanStatusDisplay = () => {
    const hasBanStatus = banStatus.length > 0 || blacklistStatus.length > 0;
    
    if (!hasBanStatus) {
      return (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center shadow-sm">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="text-green-800 font-medium">No Active Restrictions</p>
          <p className="text-green-600 text-sm mt-1">Your account is in good standing</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {banStatus.map((ban) => (
          <div key={ban._id} className="bg-red-50 border border-red-200 rounded-2xl shadow-sm p-6">
            <div className="flex items-start mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636" />
                </svg>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-lg text-red-800">Account Banned</h3>
                  <StatusBadge status="Banned" type="banned" />
                </div>
                <p className="text-red-700 font-medium mb-3">
                  Dr. {ban.doctor?.firstName} {ban.doctor?.lastName}
                </p>
                <p className="text-red-600 text-sm mb-3">
                  Due to some reasons you have been banned. Call for more information.
                </p>
                <div className="bg-white rounded-lg p-3 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Contact:</span>
                    <span className="text-gray-900 font-medium">{ban.doctor?.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Ban Count:</span>
                    <span className="text-gray-900 font-medium">{ban.banCount} time(s)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Date Banned:</span>
                    <span className="text-gray-900 font-medium">{formatDate(ban.dateBanned)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {blacklistStatus.map((blacklist) => (
          <div key={blacklist._id} className="bg-red-50 border border-red-200 rounded-2xl shadow-sm p-6">
            <div className="flex items-start mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.866-.833-2.634 0L4.18 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-lg text-red-800">Account Blacklisted</h3>
                  <StatusBadge status="Blacklisted" type="blacklisted" />
                </div>
                <p className="text-red-700 font-medium mb-3">
                  Dr. {blacklist.doctor?.firstName} {blacklist.doctor?.lastName}
                </p>
                <p className="text-red-600 text-sm mb-3">
                  You have been blacklisted. Call for more information.
                </p>
                <div className="bg-white rounded-lg p-3 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Contact:</span>
                    <span className="text-gray-900 font-medium">{blacklist.doctor?.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Blacklisted On:</span>
                    <span className="text-gray-900 font-medium">{formatDate(blacklist.blacklistedOn)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full text-center">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.866-.833-2.634 0L4.18 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Authentication Required</h3>
          <p className="text-gray-600">Please login to view your appointments</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full text-center">
          <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Loading</h3>
          <p className="text-gray-600">Fetching your appointments...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Error</h3>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  const showBanTab = banStatus.length > 0 || blacklistStatus.length > 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="px-4 py-6">
          <h1 className="text-2xl font-bold text-gray-900">My Appointments</h1>
        </div>
        
        {/* Tabs */}
        <div className="px-4 pb-0">
          <div className="flex overflow-x-auto space-x-1 pb-2">
            {[
              { label: "All", value: "all", count: appointments.length, icon: "📋" },
              { label: "Pending", value: "pending", count: pendingCount, icon: "⏳" },
              { label: "Ready Today", value: "upcoming", count: upcomingCount, icon: "✅" },
              { label: "History", value: "history", count: historyCount, icon: "📚" },
              ...(showBanTab ? [{ label: "Ban Status", value: "banStatus", count: banStatus.length + blacklistStatus.length, icon: "⚠️" }] : []),
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`flex items-center px-4 py-2.5 rounded-full font-medium text-sm whitespace-nowrap transition-all duration-200 ${
                  activeTab === tab.value
                    ? "bg-blue-600 text-white shadow-lg"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
                {tab.value !== "banStatus" && (
                  <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                    activeTab === tab.value 
                      ? "bg-white bg-opacity-20 text-white" 
                      : "bg-white text-gray-600"
                  }`}>
                    {tab.count}
                  </span>
                )}
                {tab.value === "banStatus" && showBanTab && (
                  <span className="ml-2 px-2 py-0.5 bg-red-500 text-white rounded-full text-xs">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {cancelError && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-4">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-red-700 font-medium">{cancelError}</p>
            </div>
          </div>
        )}

        {activeTab === "banStatus" ? (
          <BanStatusDisplay />
        ) : filteredAppointments.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Appointments</h3>
            <p className="text-gray-600">No appointments found for this category</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAppointments.map((appointment) => (
              <div
                key={appointment._id}
                className={`bg-white rounded-2xl shadow-sm border-2 transition-all duration-200 hover:shadow-md 
                  ${appointment.status?.toLowerCase().includes("pending")
                    ? "border-amber-200 bg-amber-50"
                    : appointment.type === "upcoming"
                    ? "border-blue-200"
                    : "border-gray-200"
                  }`}
              >
                <div className="p-6">
                  {/* Doctor Info Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          Dr. {appointment.doctor.firstName} {appointment.doctor.lastName}
                        </h3>
                        <p className="text-sm text-gray-600">{appointment.doctor?.specialization}</p>
                      </div>
                    </div>
                    <StatusBadge status={appointment.status} type={appointment.type} />
                  </div>

                  {/* Appointment Details */}
                  <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-3">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Date</p>
                        <p className="font-medium text-gray-900">{formatDate(appointment.appointmentDate)}</p>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Time</p>
                        <p className="font-medium text-gray-900">{appointment.appointmentTime}</p>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                        <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Consultation Fee</p>
                        <p className="font-medium text-gray-900">{appointment.doctor?.consultationFee} DA</p>
                      </div>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="bg-blue-50 rounded-xl p-4 mb-4">
                    <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                      <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      Contact Information
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Phone:</span>
                        <span className="text-gray-900 font-medium">{appointment.doctor?.phone}</span>
                      </div>
                      <div className="flex justify-between items-start">
                        <span className="text-gray-600">Address:</span>
                        <span className="text-gray-900 font-medium text-right max-w-48">
                          {appointment.doctor?.address?.street}, {appointment.doctor?.address?.city}, {appointment.doctor?.address?.state}, {appointment.doctor?.address?.postalCode}, {appointment.doctor?.address?.country}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Notes */}
                  {appointment.notes && (
                    <div className="bg-yellow-50 rounded-xl p-4 mb-4">
                      <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                        <svg className="w-5 h-5 text-yellow-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Notes
                      </h4>
                      <p className="text-gray-700 text-sm">{appointment.notes}</p>
                    </div>
                  )}
                  
                  {/* Files Section */}
                  <FileDisplay files={appointment.filePaths} />
                  
                  {/* Cancel Button */}
                  {appointment.status?.toLowerCase().includes("pending") && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <button
                        onClick={() => handleCancelAppointment(appointment._id)}
                        disabled={cancelLoading}
                        className="w-full py-3 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white rounded-xl font-medium transition-all duration-200 flex justify-center items-center shadow-sm"
                      >
                        {cancelLoading ? (
                          <>
                            <svg className="animate-spin h-5 w-5 mr-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Processing...
                          </>
                        ) : (
                          <>
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            Cancel Appointment
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AllAppointmentsView;