import React, { useEffect, useState } from "react";
import { 
  Calendar, 
  Clock, 
  Users, 
  Activity, 
  Bell, 
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Stethoscope,
  FileText
} from "lucide-react";

function Dashboard() {
  const [doctorName, setDoctorName] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    // Get doctor info from URL parameters or use defaults
    const urlParams = new URLSearchParams(window.location.search);
    const doctorFirstNameFromUrl = urlParams.get("firstName");
    const specializationFromUrl = urlParams.get("specialization");
    const doctorIdFromUrl = urlParams.get("userId");

    if (doctorFirstNameFromUrl) {
      setDoctorName(doctorFirstNameFromUrl);
      setSpecialization(specializationFromUrl || "");
    } else {
      // Set default values for demo
      setDoctorName("Smith");
      setSpecialization("General Practice");
    }

    if (doctorIdFromUrl) {
      setDoctorId(doctorIdFromUrl);
    }

    // Update time every minute
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const quickStats = [
    
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      {/* Header Section */}
      <div className="mb-6">
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Welcome Back, Dr. {doctorName}!
              </h1>
              <p className="text-slate-600 mt-2 flex items-center">
                <Calendar className="w-4 h-4 mr-2" />
                {new Date().toLocaleDateString("en-US", {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
                {specialization && (
                  <>
                    <span className="mx-2">•</span>
                    <span className="text-blue-600 font-medium">{specialization}</span>
                  </>
                )}
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-slate-800">
                {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
              <div className="flex items-center text-green-600 text-sm font-medium">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                System Online
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {quickStats.map((stat, index) => (
          <div 
            key={stat.title} 
            className="bg-white rounded-2xl shadow-lg p-4 border border-slate-200 hover:shadow-xl transition-all duration-300 hover:scale-105"
            style={{
              animation: `fadeInUp 0.6s ease-out ${index * 0.1}s both`
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">{stat.title}</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                <stat.icon className={`w-6 h-6 ${stat.textColor}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}

export default Dashboard;