import React, { useEffect, useState } from "react";

function Dashboard() {
  const [doctorFirstName, setDoctorFirstName] = useState("");
  const [doctorId, setDoctorId] = useState("");

  useEffect(() => {
    // Retrieve doctor info from URL query parameters
    const urlParams = new URLSearchParams(window.location.search);
    const doctorFirstNameFromUrl = urlParams.get("firstName");
    const specialization = urlParams.get("specialization");
    const doctorIdFromUrl = urlParams.get("userId");

    if (doctorFirstNameFromUrl) {
      localStorage.setItem("firstName", doctorFirstNameFromUrl);
      localStorage.setItem("specialization", specialization);
      setDoctorFirstName(doctorFirstNameFromUrl);
    }

    if (doctorIdFromUrl) {
      localStorage.setItem("doctorId", doctorIdFromUrl);
      setDoctorId(doctorIdFromUrl);
    }

    console.log("Doctor's First Name:", doctorFirstNameFromUrl);
    console.log("Doctor's ID:", doctorIdFromUrl);
  }, []);

  return (
    <div className="space-y-6">
      {/* Welcome Message with Animation */}
      <div
        className="flex items-center justify-between"
        style={{ opacity: 1, transition: "opacity 1s ease-in" }}
      >
        <h1 className="text-2xl font-bold">Welcome Back, {doctorFirstName || "Doctor"}!</h1>
      </div>

      {/* Today's Date */}
      <div
        className="text-sm text-gray-500"
        style={{ opacity: 1, transition: "opacity 1s ease-in 0.5s" }}
      >
        <p>{new Date().toLocaleDateString("en-US", { 
          weekday: 'long', 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        })}</p>
      </div>

      {/* Information Section with Animations */}
      <div
        className="mt-6"
        style={{ opacity: 1, transition: "opacity 1s ease-in 1s" }}
      >
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold">Today's Information</h2>
          <ul className="list-disc pl-5 mt-2">
            <li>Your schedule is ready for today.</li>
            <li>Don’t forget to follow-up on the pending appointments.</li>
            <li>Ensure all medical records are updated for today's patients.</li>
          </ul>
        </div>
      </div>

      {/* Upcoming Appointments */}
      
        
      {/* Tasks Progress */}


      {/* Reminder Section */}
      <div
        className="mt-6"
        style={{ opacity: 1, transition: "opacity 1s ease-in 2.5s" }}
      >
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold">Important Reminders</h2>
          <ul className="list-disc pl-5 mt-2">
            <li>Check all patient records before appointments.</li>
            <li>Review patient history for any special needs.</li>
            <li>Be prepared for any medical emergencies.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
