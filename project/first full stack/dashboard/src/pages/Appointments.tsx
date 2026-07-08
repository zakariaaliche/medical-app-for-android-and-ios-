import React, { useState, useEffect } from "react";
import { AppointmentCard } from "@/components/dashboard/AppointmentCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/use-toast";
import API from "@/utils/api";  // Import the API utility

function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [completedAppointments, setCompletedAppointments] = useState([]);

  useEffect(() => {
    // Retrieve the doctorId from localStorage
    const doctorId = localStorage.getItem("doctorId");
    console.log("Doctor ID from localStorage:", doctorId);

    if (doctorId) {
      // Fetch the appointments for the doctor from the backend
      API.get(`/appointments/doctor/${doctorId}`)
        .then(response => {
          // Assuming appointments are in the response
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

    // In a real app, this would fetch completed appointments from an API
    const mockHistory = [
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
        status: "banned",
        warnings: 3
      }
    ];
    setCompletedAppointments(mockHistory);
  }, []);  // Empty dependency array ensures this runs only once when the component mounts

  const handleStatusChange = (id, newStatus) => {
    setAppointments(prevAppointments =>
      prevAppointments.map(appointment => {
        if (appointment.id === id) {
          // If marking as banned, handle the blacklisting logic
          if (newStatus === "banned") {
            return { 
              ...appointment, 
              status: newStatus, 
              warnings: 3, 
              isBlacklisted: true 
            };
          }
          
          // If marking as no-show, increment warnings
          if (newStatus === "no-show") {
            const warnings = (appointment.warnings || 0) + 1;
            const isBlacklisted = warnings >= 3;
            
            if (isBlacklisted) {
              toast({
                title: "Patient Banned",
                description: `${appointment.patientName} has been banned after ${warnings} absences`,
                variant: "destructive",
              });
            }
            
            return { 
              ...appointment, 
              status: newStatus, 
              warnings, 
              isBlacklisted 
            };
          }

          // If marking as SMS sent
          if (newStatus === "sms-sent") {
            // Automatically switch to the "Ready" tab
            setActiveTab("ready");
            
            return {
              ...appointment,
              status: newStatus,
              smsSent: true
            };
          }
          
          // If marking as done, just update status
          if (newStatus === "done") {
            // Move the appointment to completed appointments
            const completedAppointment = { 
              ...appointment, 
              status: newStatus 
            };
            
            setCompletedAppointments(prev => [completedAppointment, ...prev]);
            
            // We could remove it from the current list, but for now we'll just update the status
            return completedAppointment;
          }
          
          // Default case, just update the status
          return { ...appointment, status: newStatus };
        }
        return appointment;
      })
    );
  };

  const filteredAppointments = (() => {
    if (activeTab === "completed") {
      return completedAppointments;
    }
    
    return appointments.filter(apt => {
      if (activeTab === "all") return true;
      if (activeTab === "pending") return apt.status === "pending";
      if (activeTab === "ready") return apt.status === "sms-sent" || apt.smsSent;
      if (activeTab === "no-show") return apt.status === "no-show";
      if (activeTab === "banned") return apt.isBlacklisted === true || apt.status === "banned";
      return true;
    });
  })();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Appointments</h1>

      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="pending">Upcoming</TabsTrigger>
          <TabsTrigger value="ready">Ready</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="no-show">Absent</TabsTrigger>
          <TabsTrigger value="banned">Banned</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {filteredAppointments.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No appointments found</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredAppointments.map(appointment => (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  onStatusChange={handleStatusChange}
                  showActions={(appointment.status === "pending" || appointment.status === "sms-sent") && !appointment.isBlacklisted}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default Appointments;
