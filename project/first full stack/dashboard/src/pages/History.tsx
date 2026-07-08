
import { useState, useEffect } from "react";

// Define the AppointmentData type if not imported
interface AppointmentData {
  id: string;
  patientName: string;
  date: string;
  time: string;
  reason: string;
  status: string;
  warnings: number;
  isBlacklisted?: boolean;
}

// Mock data for completed appointments
const initialHistoricalAppointments: AppointmentData[] = [
  {
    id: "h1",
    patientName: "John Smith",
    date: "Mar 25, 2025",
    time: "10:00 AM",
    reason: "Flu symptoms",
    status: "done",
    warnings: 0
  },
  {
    id: "h2",
    patientName: "Sarah Johnson",
    date: "Mar 20, 2025",
    time: "11:30 AM",
    reason: "Blood test",
    status: "done",
    warnings: 0
  },
  {
    id: "h3",
    patientName: "Michael Davis",
    date: "Mar 15, 2025",
    time: "9:15 AM",
    reason: "Initial consultation",
    status: "done",
    warnings: 0
  },
  {
    id: "h4",
    patientName: "Emma Wilson",
    date: "Mar 10, 2025",
    time: "2:30 PM",
    reason: "Annual physical",
    status: "done",
    warnings: 0
  },
  {
    id: "h5",
    patientName: "Robert Johnson",
    date: "Mar 5, 2025",
    time: "3:45 PM",
    reason: "Heart checkup",
    status: "done",
    warnings: 0
  }
];

export default function History() {
  const [appointments, setAppointments] = useState<AppointmentData[]>([]);

  useEffect(() => {
    // In a real app, this would fetch from an API
    setAppointments(initialHistoricalAppointments);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Appointment History</h1>
        <div className="text-sm text-gray-500">
          {new Date().toLocaleDateString("en-US", { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>

      {appointments.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-muted-foreground">No completed appointments found</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {appointments.map((appointment) => (
            <div 
              key={appointment.id} 
              className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-medium">{appointment.patientName}</h3>
                  <p className="text-sm text-gray-500">
                    {appointment.date} at {appointment.time}
                  </p>
                </div>
                <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                  Completed
                </span>
              </div>
              <div className="mt-2">
                <p className="text-sm text-gray-700">Reason: {appointment.reason}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
