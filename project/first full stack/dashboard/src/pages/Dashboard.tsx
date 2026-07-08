
import { BarChart, CalendarDays, CheckSquare, Users, AlertTriangle } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { AppointmentCard, AppointmentData } from "@/components/dashboard/AppointmentCard";

// Mock data
const stats = [
  {
    title: "Total Patients",
    value: 235,
    icon: <Users className="h-6 w-6 text-medicalblue-600" />,
    description: "+12% from last month"
  },
  {
    title: "Total Appointments",
    value: 87,
    icon: <CalendarDays className="h-6 w-6 text-medicalblue-600" />,
    description: "This month"
  },
  {
    title: "Completed Appointments",
    value: 54,
    icon: <CheckSquare className="h-6 w-6 text-medicalblue-600" />,
    description: "62% completion rate"
  },
  {
    title: "No-shows",
    value: 8,
    icon: <AlertTriangle className="h-6 w-6 text-medicalblue-600" />,
    description: "9% of appointments"
  }
];

const recentAppointments: AppointmentData[] = [
  {
    id: "1",
    patientName: "John Smith",
    date: "Today",
    time: "10:00 AM",
    reason: "Annual check-up",
    status: "pending",
    warnings: 0
  },
  {
    id: "2",
    patientName: "Sarah Johnson",
    date: "Today",
    time: "11:30 AM",
    reason: "Cardiac evaluation",
    status: "done",
    warnings: 0
  },
  {
    id: "3",
    patientName: "Michael Davis",
    date: "Tomorrow",
    time: "9:15 AM",
    reason: "Follow-up consultation",
    status: "pending",
    warnings: 1
  }
];

export default function Dashboard() {
  const handleStatusChange = (id: string, newStatus: "done" | "no-show") => {
    // In a real app, this would update the appointment status and trigger necessary actions
    console.log(`Appointment ${id} marked as ${newStatus}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="text-sm text-gray-500">
          {new Date().toLocaleDateString("en-US", { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            description={stat.description}
          />
        ))}
      </div>

      <div className="border-t border-gray-200 pt-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Today's Appointments</h2>
          <a href="/appointments" className="text-sm text-medicalblue-600 hover:underline">
            View all
          </a>
        </div>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {recentAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              onStatusChange={handleStatusChange}
              showActions={appointment.status === "pending" && !appointment.isBlacklisted}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
