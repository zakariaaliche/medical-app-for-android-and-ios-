
import React from "react";
import { BarChart, CheckSquare, Mail, Phone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatCard } from "@/components/dashboard/StatCard";

// Mock data for staff members
const staffMembers = [
  {
    id: 1,
    name: "Dr. William Johnson",
    role: "Cardiologist",
    email: "w.johnson@example.com",
    phone: "+1 (555) 123-4567",
    avatar: null,
    appointments: 18,
    department: "Cardiology"
  },
  {
    id: 2,
    name: "Dr. Sarah Smith",
    role: "Neurologist",
    email: "s.smith@example.com",
    phone: "+1 (555) 234-5678",
    avatar: null,
    appointments: 15,
    department: "Neurology"
  },
  {
    id: 3,
    name: "Dr. Michael Brown",
    role: "Pediatrician",
    email: "m.brown@example.com",
    phone: "+1 (555) 345-6789",
    avatar: null,
    appointments: 22,
    department: "Pediatrics"
  },
  {
    id: 4,
    name: "Dr. Emily Davis",
    role: "Dermatologist",
    email: "e.davis@example.com",
    phone: "+1 (555) 456-7890",
    avatar: null,
    appointments: 12,
    department: "Dermatology"
  },
  {
    id: 5,
    name: "Nurse Rebecca Wilson",
    role: "Head Nurse",
    email: "r.wilson@example.com",
    phone: "+1 (555) 567-8901",
    avatar: null,
    appointments: 30,
    department: "General"
  },
  {
    id: 6,
    name: "Nurse David Miller",
    role: "Registered Nurse",
    email: "d.miller@example.com",
    phone: "+1 (555) 678-9012",
    avatar: null,
    appointments: 25,
    department: "Emergency"
  }
];

// Stats data
const stats = [
  {
    title: "Total Staff",
    value: 16,
    icon: <BarChart className="h-6 w-6 text-medicalblue-600" />,
    description: "Doctors and nurses"
  },
  {
    title: "Departments",
    value: 8,
    icon: <BarChart className="h-6 w-6 text-medicalblue-600" />,
    description: "Specialized units"
  },
  {
    title: "Total Appointments",
    value: 248,
    icon: <CheckSquare className="h-6 w-6 text-medicalblue-600" />,
    description: "This month"
  }
];

function Staff() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Staff Management</h1>

      <div className="grid gap-6 md:grid-cols-3">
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

      <h2 className="text-xl font-semibold mt-8">Staff Directory</h2>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {staffMembers.map((staff) => (
          <Card key={staff.id}>
            <CardContent className="p-6">
              <div className="flex flex-col items-center text-center mb-4">
                <Avatar className="h-20 w-20 mb-2">
                  <AvatarFallback className="bg-medicalblue-100 text-medicalblue-700">
                    {staff.name.split(" ").map(n => n[0]).join("")}
                  </AvatarFallback>
                </Avatar>
                <h3 className="font-semibold text-lg">{staff.name}</h3>
                <p className="text-sm text-muted-foreground">{staff.role}</p>
                <Badge className="mt-2">{staff.department}</Badge>
              </div>
              
              <div className="space-y-2 mt-4">
                <div className="flex items-center text-sm">
                  <Mail className="h-4 w-4 mr-2 text-muted-foreground" />
                  <span>{staff.email}</span>
                </div>
                <div className="flex items-center text-sm">
                  <Phone className="h-4 w-4 mr-2 text-muted-foreground" />
                  <span>{staff.phone}</span>
                </div>
                <div className="flex items-center text-sm">
                  <CheckSquare className="h-4 w-4 mr-2 text-muted-foreground" />
                  <span>{staff.appointments} appointments this month</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default Staff;
