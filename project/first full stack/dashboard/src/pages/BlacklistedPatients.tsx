
import { useState, useEffect } from "react";
import { AppointmentCard, AppointmentData } from "@/components/dashboard/AppointmentCard";
import { toast } from "@/components/ui/use-toast";

export default function BlacklistedPatients() {
  const [blacklistedPatients, setBlacklistedPatients] = useState<AppointmentData[]>([]);

  useEffect(() => {
    // In a real app, this would fetch blacklisted patients from an API
    // For now, we'll use the mock data filtered for blacklisted patients
    const fetchBlacklistedPatients = async () => {
      // Mock data - in a real app this would be an API call
      const mockAppointments: AppointmentData[] = [
        {
          id: "5",
          patientName: "Robert Brown",
          date: "Apr 15, 2025",
          time: "3:30 PM",
          reason: "Diabetes follow-up",
          status: "no-show",
          warnings: 3,
          isBlacklisted: true
        },
        {
          id: "7",
          patientName: "Alex Turner",
          date: "Mar 10, 2025",
          time: "1:15 PM",
          reason: "Hypertension check",
          status: "no-show",
          warnings: 3,
          isBlacklisted: true
        },
        {
          id: "8",
          patientName: "Maria Garcia",
          date: "Feb 22, 2025",
          time: "9:45 AM",
          reason: "Physical therapy",
          status: "no-show",
          warnings: 4,
          isBlacklisted: true
        }
      ];
      
      setBlacklistedPatients(mockAppointments);
    };

    fetchBlacklistedPatients();
  }, []);

  const handleRemoveFromBlacklist = (id: string) => {
    setBlacklistedPatients(prevPatients => 
      prevPatients.filter(patient => patient.id !== id)
    );
    
    toast({
      title: "Patient Removed from Blacklist",
      description: "The patient has been removed from the blacklist",
    });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Blacklisted Patients</h1>
      <p className="text-muted-foreground">
        These patients have been blacklisted due to repeated missed appointments
      </p>

      {blacklistedPatients.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-muted-foreground">No blacklisted patients found</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {blacklistedPatients.map(patient => (
            <div key={patient.id} className="bg-white border border-red-200 rounded-lg shadow-sm">
              <div className="p-4 relative">
                <span className="absolute top-3 right-3 bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded">
                  Blacklisted
                </span>
                <h3 className="font-medium">{patient.patientName}</h3>
                <p className="text-sm text-muted-foreground">
                  Last appointment: {patient.date} at {patient.time}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Reason: {patient.reason}
                </p>
                <div className="mt-2 flex items-center gap-1">
                  <span className="text-sm font-medium text-red-700">
                    {patient.warnings} warnings
                  </span>
                </div>
                <div className="mt-4">
                  <button 
                    onClick={() => handleRemoveFromBlacklist(patient.id)}
                    className="w-full text-center px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50"
                  >
                    Remove from blacklist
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
