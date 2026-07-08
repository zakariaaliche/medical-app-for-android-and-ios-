
import { useState, useEffect } from "react";
import { AppointmentCard, AppointmentData } from "@/components/dashboard/AppointmentCard";

// Mock data for completed appointments with historical data
const completedAppointmentsData: AppointmentData[] = [
  {
    id: "2",
    patientName: "Sarah Johnson",
    date: "Mar 5, 2025",
    time: "11:30 AM",
    reason: "Cardiac evaluation",
    status: "done",
    warnings: 0
  },
  {
    id: "7",
    patientName: "David Miller",
    date: "Mar 2, 2025",
    time: "10:00 AM",
    reason: "Post-surgery check",
    status: "done",
    warnings: 0
  },
  {
    id: "8",
    patientName: "Lisa Clark",
    date: "Feb 25, 2025",
    time: "1:15 PM",
    reason: "Prescription renewal",
    status: "done",
    warnings: 0
  },
  {
    id: "9",
    patientName: "Thomas Wilson",
    date: "Feb 18, 2025",
    time: "9:30 AM",
    reason: "Annual physical",
    status: "done",
    warnings: 0
  },
  {
    id: "10",
    patientName: "Emma Thompson",
    date: "Feb 10, 2025",
    time: "2:00 PM",
    reason: "Blood pressure monitoring",
    status: "done",
    warnings: 0
  },
  {
    id: "11",
    patientName: "James Anderson",
    date: "Feb 5, 2025",
    time: "11:00 AM",
    reason: "Medication review",
    status: "done",
    warnings: 0
  }
];

export default function CompletedAppointments() {
  const [appointments] = useState<AppointmentData[]>(completedAppointmentsData);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Historique des rendez-vous</h1>
      </div>

      {appointments.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-muted-foreground">Aucun historique de rendez-vous trouvé</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {appointments.map(appointment => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              showActions={false}
            />
          ))}
        </div>
      )}
    </div>
  );
}
