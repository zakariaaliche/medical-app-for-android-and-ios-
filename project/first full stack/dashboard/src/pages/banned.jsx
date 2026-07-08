import React, { useState, useEffect } from "react";
import { toast } from "@/components/ui/use-toast";
import API from "@/utils/api";
import { Button } from "@/components/ui/button";

function Banned() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingIds, setRemovingIds] = useState(new Set()); // Track removing state per appointment

  // Fetch banned appointments for the doctor
  useEffect(() => {
    const doctorId = localStorage.getItem("doctorId");

    console.log("doctorId:", doctorId);

    if (doctorId) {
      console.log(`Making API request to /appointments/banned/doctor/${doctorId}`);

      API.get(`/appointments/banned/doctor/${doctorId}`)
        .then((response) => {
          console.log("API Response:", response);
          if (response && response.appointments) {
            setAppointments(response.appointments);
          }
        })
        .catch((error) => {
          console.error("Error fetching banned appointments:", error);
          toast({
            title: "Error",
            description: "There was an error fetching the banned appointments.",
            variant: "destructive",
          });
        })
        .finally(() => setLoading(false));
    } else {
      console.error("Doctor ID is not available in localStorage.");
      setLoading(false);
    }
  }, []);

  // Function to remove an appointment from the banned list
  // Alternative frontend approach using query parameters
const removeFromBannedList = async (appointment) => {
  const appointmentId = appointment.userId.$oid;
  
  // Add this appointment ID to the removing set
  setRemovingIds(prev => new Set(prev).add(appointmentId));
  
  const doctorId = localStorage.getItem("doctorId");

  if (!doctorId) {
    toast({
      title: "Error",
      description: "Doctor ID is missing. Please log in again.",
      variant: "destructive",
    });
    setRemovingIds(prev => {
      const newSet = new Set(prev);
      newSet.delete(appointmentId);
      return newSet;
    });
    return;
  }

  if (!appointmentId) {
    toast({
      title: "Error",
      description: "Appointment ID is missing.",
      variant: "destructive",
    });
    setRemovingIds(prev => {
      const newSet = new Set(prev);
      newSet.delete(appointmentId);
      return newSet;
    });
    return;
  }

  console.log("Removing from banned list:");
  console.log("- userId (appointmentId):", appointmentId);
  console.log("- doctorId:", doctorId);

  try {
    // Method 1: Try with query parameters (simpler and more reliable)
    const url = `/appointments/banned/${appointmentId}?doctorId=${encodeURIComponent(doctorId)}`;
    console.log("DELETE URL:", url);
    
    const response = await API.delete(url);
    console.log("Delete response:", response);

    toast({
      title: "Removed from Banned List",
      description: "This patient has been removed from the banned list.",
    });

    // Remove from local state
    setAppointments((prevAppointments) =>
      prevAppointments.filter((appointment) => appointment.userId.$oid !== appointmentId)
    );
    
  } catch (err) {
    console.error("Error removing from banned list:", err);
    console.error("Error details:", err.message);
    
    // Try to parse error response
    let errorMessage = "Could not remove patient from the banned list.";
    
    try {
      // Handle different error response formats
      if (err.message.includes('404')) {
        errorMessage = "Record not found. The patient may have already been removed or the doctor ID doesn't match.";
      } else if (err.message.includes('400')) {
        errorMessage = "Invalid request. Please check the appointment and doctor information.";
      } else if (err.message.includes('500')) {
        errorMessage = "Server error occurred. Please try again or contact support.";
      }
      
      // Try to extract JSON error message if available
      const errorText = err.message;
      if (errorText.includes('{')) {
        const jsonStart = errorText.indexOf('{');
        const errorJson = JSON.parse(errorText.substring(jsonStart));
        if (errorJson.message) {
          errorMessage = errorJson.message;
        }
        if (errorJson.debug) {
          console.log("Server debug info:", errorJson.debug);
        }
      }
    } catch (parseError) {
      console.log("Could not parse error response:", parseError);
    }
    
    toast({
      title: "Error",
      description: errorMessage,
      variant: "destructive",
    });
  } finally {
    // Remove from removing set when done
    setRemovingIds(prev => {
      const newSet = new Set(prev);
      newSet.delete(appointmentId);
      return newSet;
    });
  }
};
  // Handling the loading state
  if (loading) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Loading banned appointments...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Banned List</h1>
      <p className="text-muted-foreground">
        These patients have been banned due to missed appointments.
      </p>

      {appointments.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-muted-foreground">No banned appointments found</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {appointments.map((appointment) => {
            const appointmentId = appointment.userId.$oid;
            const isRemoving = removingIds.has(appointmentId);
            
            return (
              <div
                key={appointment._id} // Ensure unique key for each appointment
                className="bg-white border border-red-200 rounded-lg shadow-sm relative"
              >
                <div className="p-4 relative">
                  <span className="absolute top-3 right-3 bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded">
                    Banned
                  </span>
                  <h3 className="font-medium">{appointment.patientName}</h3>

                  <p className="text-sm text-gray-500 mt-1">
                    {appointment.userId.$oid}
                  </p>
                  <div className="mt-2 flex items-center gap-1">
                    <span className="text-sm font-medium text-red-700">
                      {appointment.banCount} warnings
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    Last Banned On: {appointment.dateBanned}
                  </p>
                  <div className="mt-4 flex justify-between gap-2">
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => removeFromBannedList(appointment)} // Pass the entire appointment object
                      disabled={isRemoving}
                      className="w-full text-center px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50"
                    >
                      {isRemoving ? "Removing..." : "Remove from Banned List"}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Banned;