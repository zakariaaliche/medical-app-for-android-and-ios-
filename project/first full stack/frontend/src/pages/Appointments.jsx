import React, { useState, useEffect } from "react";
import { AppointmentCard } from "@/components/dashboard/AppointmentCard";
import { toast } from "@/components/ui/use-toast";
import API from "@/utils/api";  // Import the API utility

function Appointments() {
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    const doctorId = localStorage.getItem("doctorId");
    console.log("Doctor ID from localStorage:", doctorId);

    if (doctorId) {
      // Fetch all appointments for the doctor from the backend
      API.get(`/appointments/doctor/${doctorId}`)
        .then(response => {
          console.log("Appointments fetched:", response.appointments);
          setAppointments(response.appointments);
        })
        .catch(error => {
          console.error("Error fetching appointments:", error);
          toast({
            title: "Error",
            description: "There was an error fetching the appointments.",
            variant: "destructive",
          });
        });
    }
  }, []);

  const handleStatusChange = (appointmentId, newStatus) => {
    setAppointments(prevAppointments =>
      prevAppointments.map(appointment => {
        if (appointment.appointmentId === appointmentId) {
          return { ...appointment, status: newStatus };
        }
        return appointment;
      })
    );
  };

  const handleDeleteAppointment = (appointmentId) => {
    // Remove the deleted appointment from the state to trigger a re-render
    setAppointments(prevAppointments => 
      prevAppointments.filter(appointment => appointment.appointmentId !== appointmentId)
    );

    // Send delete request to the API
    API.delete(`/appointments/${appointmentId}`)
      .then(() => {
        toast({
          title: "Appointment Deleted",
          description: "The appointment has been successfully deleted.",
        });
      })
      .catch((error) => {
        toast({
          title: "Error",
          description: "There was an error deleting the appointment.",
          variant: "destructive",
        });
        console.error("Error deleting appointment:", error);
      });
  };

  // Handle file click: Open file in a new tab
  const handleFileClick = (filePath) => {
    console.log("Opening file:", filePath);  // Log to verify file path
    window.open(`http://localhost:5000/${filePath}`, "_blank");
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Appointments</h1>

      <div className="mt-6">
        {appointments.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No appointments available</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {appointments.map(appointment => (
              <AppointmentCard
                key={appointment.appointmentId}
                appointment={appointment}
                onStatusChange={handleStatusChange}
                onDelete={handleDeleteAppointment} // Pass the delete handler to AppointmentCard
              >
                {/* Display file indicators (e.g., File 1, File 2) */}
              
              </AppointmentCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Appointments;
