import React, { useState, useEffect } from "react";
import { toast } from "@/components/ui/use-toast";
import API from "@/utils/api";
import { CalendarDays, Paperclip, File, User, Phone, MapPin } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function History() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fileDialogOpen, setFileDialogOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  useEffect(() => {
    const doctorId = localStorage.getItem("doctorId");

    if (doctorId) {
      API.get(`/appointments/historique/doctor/${doctorId}`)
        .then((response) => {
          if (response && response.appointments) {
            setAppointments(response.appointments);
          }
        })
        .catch((error) => {
          console.error("Error fetching historical appointments:", error);
          toast({
            title: "Error",
            description: "There was an error fetching the historical appointments.",
            variant: "destructive",
          });
        })
        .finally(() => setLoading(false));
    } else {
      console.error("Doctor ID is not available in localStorage.");
      setLoading(false);
    }
  }, []);

  const openFile = (filePath) => {
    try {
      let normalizedPath;
      if (filePath.includes('\\')) {
        normalizedPath = filePath.split('\\').pop();
      } else if (filePath.includes('/')) {
        normalizedPath = filePath.split('/').pop();
      } else {
        normalizedPath = filePath;
      }
      const fileUrl = `http://localhost:5000/uploads/${normalizedPath}`;
      window.open(fileUrl, '_blank');
    } catch (error) {
      console.error('Error opening file:', error);
      toast({
        title: "Error",
        description: "Could not open the file. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Loading historical appointments...</p>
      </div>
    );
  }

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
          {appointments.map((appointment, index) => {
            const hasFiles = appointment.filePaths && appointment.filePaths.length > 0;

            // Determine status label and styles
            let statusLabel = "completed";
            let statusClasses = "bg-yellow-100 text-yellow-800";

            if (appointment.status === "completed") {
              statusLabel = "Completed";
              statusClasses = "bg-green-100 text-green-800";
            } else if (appointment.status === "rejected") {
              statusLabel = "Rejected";
              statusClasses = "bg-red-100 text-red-800";
            }

            return (
              <div key={index} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{appointment.patientName}</h3>
                      {hasFiles && (
                        <Badge 
                          variant="outline" 
                          className="bg-blue-100 text-blue-700 border-blue-300 flex items-center gap-1 cursor-pointer"
                          onClick={() => {
                            setSelectedAppointment(appointment);
                            setFileDialogOpen(true);
                          }}
                        >
                          <Paperclip className="h-3 w-3" />
                          {appointment.filePaths.length} {appointment.filePaths.length === 1 ? 'file' : 'files'}
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center mt-1 text-sm text-gray-500">
                      <CalendarDays className="h-4 w-4 mr-1" />
                      <span>{appointment.appointmentDate} at {appointment.appointmentTime}</span>
                    </div>

                    {appointment.userDetails && (
                      <div className="mt-2 space-y-1 text-sm text-gray-600">
                        {appointment.userDetails.gender && (
                          <div className="flex items-center">
                            <User className="h-3 w-3 mr-1" />
                            <span>Gender: {appointment.userDetails.gender}</span>
                          </div>
                        )}
                        {appointment.userDetails.phone && (
                          <div className="flex items-center">
                            <Phone className="h-3 w-3 mr-1" />
                            <span>{appointment.userDetails.phone}</span>
                          </div>
                        )}
                        {appointment.userDetails.address && (
                          <div className="flex items-start">
                            <MapPin className="h-3 w-3 mr-1 mt-1" />
                            <span>
                              {typeof appointment.userDetails.address === "object"
                                ? Object.values(appointment.userDetails.address).join(", ")
                                : appointment.userDetails.address}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {appointment.reason && (
                      <p className="mt-2 text-sm text-gray-600">
                        <span className="font-medium">Reason:</span> {appointment.reason}
                      </p>
                    )}

                    {appointment.notes && (
                      <p className="mt-1 text-sm text-gray-600">
                        <span className="font-medium">Notes:</span> {appointment.notes}
                      </p>
                    )}
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${statusClasses}`}>
                    {statusLabel}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Files Dialog */}
      <Dialog open={fileDialogOpen} onOpenChange={setFileDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {selectedAppointment?.patientName}'s Files
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              {selectedAppointment?.patientName} uploaded these files for their appointment on {selectedAppointment?.appointmentDate}
            </p>
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {selectedAppointment?.filePaths?.map((filePath, index) => {
                const fileName = filePath.includes('\\') 
                  ? filePath.split('\\').pop() 
                  : filePath.split('/').pop();

                const fileExtension = fileName.split('.').pop().toLowerCase();
                let fileColor = "text-gray-600";
                if (['pdf'].includes(fileExtension)) fileColor = "text-red-600";
                if (['png', 'jpg', 'jpeg', 'gif'].includes(fileExtension)) fileColor = "text-green-600";
                if (['doc', 'docx'].includes(fileExtension)) fileColor = "text-blue-600";

                return (
                  <div 
                    key={index} 
                    className="flex items-center p-3 border rounded-md hover:bg-gray-50 cursor-pointer"
                    onClick={() => openFile(filePath)}
                  >
                    <File className={`h-5 w-5 mr-2 ${fileColor}`} />
                    <span className="text-sm font-medium truncate">{fileName}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setFileDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default History;
