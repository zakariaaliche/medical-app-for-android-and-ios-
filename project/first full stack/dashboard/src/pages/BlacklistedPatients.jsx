import React, { useState, useEffect } from "react";
import { toast } from "@/components/ui/use-toast";
import API from "@/utils/api";

function BlacklistedPatients() {
  const [blacklistedPatients, setBlacklistedPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingPatients, setRemovingPatients] = useState(new Set());

  // Fetch blacklisted patients for the doctor
  useEffect(() => {
    const doctorId = localStorage.getItem("doctorId");

    if (doctorId) {
      // Fetch data from the blacklist collection using doctorId
      API.get(`/appointments/blacklist/doctor/${doctorId}`)
        .then((response) => {
          if (response && response.appointments) {
            setBlacklistedPatients(response.appointments);
          }
        })
        .catch((error) => {
          console.error("Error fetching blacklisted appointments:", error);
          toast({
            title: "Error",
            description: "There was an error fetching the blacklisted appointments.",
            variant: "destructive",
          });
        })
        .finally(() => setLoading(false));
    } else {
      console.error("Doctor ID is not available in localStorage.");
      setLoading(false);
    }
  }, []);

  const handleRemoveFromBlacklist = async (userId) => {
    const doctorId = localStorage.getItem("doctorId");
    
    if (!doctorId) {
      toast({
        title: "Error",
        description: "Doctor ID not found. Please log in again.",
        variant: "destructive",
      });
      return;
    }

    // Extract the actual ObjectId string if it's in the $oid format
    const userIdString = userId.$oid || userId;

    console.log("=== Remove from blacklist data ===");
    console.log("Original userId:", userId);
    console.log("Extracted userIdString:", userIdString);
    console.log("DoctorId:", doctorId);
    console.log("Data to send:", {
      userId: userIdString,
      doctorId: doctorId
    });

    // Add patient to removing set to show loading state
    setRemovingPatients(prev => new Set(prev).add(userIdString));

    try {
      // Call the API to remove from blacklist
      // Using a POST request to avoid DELETE body issues
      const response = await API.post('/appointments/blacklist/remove', {
        userId: userIdString,  // Send the ObjectId string
        doctorId: doctorId     // Send the doctorId as string
      });

      if (response && response.success) {
        // Remove patient from local state - compare with the correct userId format
        setBlacklistedPatients((prevPatients) =>
          prevPatients.filter((patient) => {
            const patientIdString = patient.userId.$oid || patient.userId;
            return patientIdString !== userIdString;
          })
        );

        toast({
          title: "Patient Removed from Blacklist",
          description: "The patient has been successfully removed from the blacklist.",
        });
      } else {
        throw new Error(response?.message || "Failed to remove patient from blacklist");
      }
    } catch (error) {
      console.error("Error removing patient from blacklist:", error);
      toast({
        title: "Error",
        description: error.message || "There was an error removing the patient from blacklist.",
        variant: "destructive",
      });
    } finally {
      // Remove patient from removing set
      setRemovingPatients(prev => {
        const newSet = new Set(prev);
        newSet.delete(userIdString);
        return newSet;
      });
    }
  };

  // Handling the loading state
  if (loading) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Loading blacklisted patients...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Blacklisted Patients</h1>
      <p className="text-muted-foreground">
        These patients have been blacklisted due to repeated missed appointments.
      </p>

      {blacklistedPatients.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-muted-foreground">No blacklisted patients found</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {blacklistedPatients.map((patient) => (
            <div key={patient.userId} className="bg-white border border-red-200 rounded-lg shadow-sm">
              <div className="p-4 relative">
                <span className="absolute top-3 right-3 bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded">
                  Blacklisted
                </span>
                <h3 className="font-medium">{patient.patientName}</h3>
                <p className="text-sm text-gray-500 mt-1">
                  {patient.userId.$oid || patient.userId}
                </p>
                <p className="text-sm text-gray-500">Banned on: {patient.dateBanned}</p>
                <div className="mt-2 flex items-center gap-1">
                  <span className="text-sm font-medium text-red-700">
                    He can no longer apply for an appointment.
                  </span>
                </div>
                <div className="mt-4 flex justify-between gap-2">
                  <button
                    onClick={() => handleRemoveFromBlacklist(patient.userId)}
                    disabled={removingPatients.has(patient.userId.$oid || patient.userId)}
                    className="w-full text-center px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {removingPatients.has(patient.userId.$oid || patient.userId) ? 'Removing...' : 'Remove from blacklist'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default BlacklistedPatients;