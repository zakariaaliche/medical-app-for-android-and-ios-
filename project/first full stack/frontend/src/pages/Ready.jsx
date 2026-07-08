import React, { useState, useEffect } from "react";
import { toast } from "@/components/ui/use-toast";
import { CheckCircle, Ban, Paperclip, File, Trash } from "lucide-react";
import API from "@/utils/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function Ready({ onStatusChange }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [banDialogOpen, setBanDialogOpen] = useState(false);
  const [banMessage, setBanMessage] = useState("");
  const [isSendingSms, setIsSendingSms] = useState(false);
  const [appointmentToManage, setAppointmentToManage] = useState(null);
  const [completingAppointments, setCompletingAppointments] = useState({});
  const [fileDialogOpen, setFileDialogOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState("");

  useEffect(() => {
    const doctorId = localStorage.getItem("doctorId");

    if (doctorId) {
      API.get(`/appointments/upcoming/doctor/${doctorId}`)
        .then((response) => {
          setAppointments(response.appointments);
        })
        .catch(() => {
          toast({
            title: "Error",
            description: "There was an error fetching the upcoming appointments.",
            variant: "destructive",
          });
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const openDeleteDialog = (appointment) => {
    setAppointmentToManage(appointment);
    setDeleteMessage(`Hello ${appointment.patientName}, your appointment scheduled for ${appointment.appointmentDate} at ${appointment.appointmentTime} has been canceled. Please contact us if you have any questions.`);
    setDeleteDialogOpen(true);
  };

  const openBanDialog = (appointment) => {
    setAppointmentToManage(appointment);
    setBanMessage(`Hello ${appointment.patientName}, due to repeated absences, we must remove you from our patient list. Please contact us for any questions.`);
    setBanDialogOpen(true);
  };

  const openFileDialog = (appointment) => {
    setSelectedAppointment(appointment);
    setFileDialogOpen(true);
  };

  const openFile = (filePath) => {
    try {
      const normalizedPath = filePath.split(/[/\\]/).pop();
      const fileUrl = `http://localhost:5000/uploads/${normalizedPath}`;
      window.open(fileUrl, '_blank');
    } catch (error) {
      toast({
        title: "Error",
        description: "Could not open the file. Please try again.",
        variant: "destructive",
      });
    }
  };

  const deleteAppointment = async () => {
    if (!appointmentToManage) return;
    
    setCompletingAppointments(prev => ({
      ...prev,
      [appointmentToManage.appointmentId]: true
    }));
  
    try {
      await API.delete(`/upcoming/doctor/${appointmentToManage.appointmentId}`);
  
      toast({
        title: "Deleted",
        description: `Appointment for ${appointmentToManage.patientName} has been deleted.`,
      });
  
      setAppointments(prev => prev.filter(app => app.appointmentId !== appointmentToManage.appointmentId));
  
      if (onStatusChange) {
        onStatusChange(appointmentToManage.appointmentId, "deleted");
      }
      
      setDeleteDialogOpen(false);
    } catch (err) {
      toast({
        title: "Error",
        description: "Could not delete the appointment. " + err.message,
        variant: "destructive",
      });
    } finally {
      setCompletingAppointments(prev => ({
        ...prev,
        [appointmentToManage.appointmentId]: false
      }));
    }
  };
  
  const sendBanNotification = async () => {
    setIsSendingSms(true);
    const userId = appointmentToManage.userId;
    const doctorId = localStorage.getItem("doctorId");

    try {
      await API.post(`/ban-user/${userId}`, { doctorId });
      await API.delete(`/upcoming/${appointmentToManage.appointmentId}`);
      setAppointments(prev => prev.filter(app => app.appointmentId !== appointmentToManage.appointmentId));

      toast({
        title: "Patient Banned",
        description: `Patient ${appointmentToManage.patientName} has been banned and their appointment has been removed.`,
      });

      setBanDialogOpen(false);
    } catch {
      toast({
        title: "Error",
        description: "Could not send ban notification or remove appointment.",
        variant: "destructive",
      });
    } finally {
      setIsSendingSms(false);
    }
  };

  const hasFiles = (appointment) => appointment.filePaths && appointment.filePaths.length > 0;

  if (loading) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Loading ready appointments...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Ready Appointments</h1>
        <div className="text-sm text-gray-500">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long", year: "numeric", month: "long", day: "numeric",
          })}
        </div>
      </div>

      {appointments.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-muted-foreground">No Ready appointments found</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {appointments.map((appointment) => (
            <div
              key={appointment.appointmentId}
              className="bg-white rounded-lg border border-gray-200 p-4 shadow-lg relative"
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium">{appointment.patientName}</h3>
                    {hasFiles(appointment) && (
                      <Badge
                        variant="outline"
                        className="bg-blue-100 text-blue-700 border-blue-300 flex items-center gap-1 cursor-pointer"
                        onClick={() => openFileDialog(appointment)}
                      >
                        <Paperclip className="h-3 w-3" />
                        {appointment.filePaths.length} {appointment.filePaths.length === 1 ? "file" : "files"}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-500">
                    {appointment.appointmentDate} at {appointment.appointmentTime}
                  </p>

                  <div className="mt-1 text-sm text-gray-600 space-y-1">
                    {appointment.userDetails?.gender && <p>Gender: {appointment.userDetails.gender}</p>}
                    {appointment.userDetails?.phone && <p>Phone: {appointment.userDetails.phone}</p>}
                    {appointment.userDetails?.address && (
                      <p>
                        Address: {typeof appointment.userDetails.address === "object"
                          ? Object.values(appointment.userDetails.address).join(", ")
                          : appointment.userDetails.address}
                      </p>
                    )}
                  </div>
                </div>
                <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800 ml-2 mt-2">
                  Ready
                </span>
              </div>
              <div className="mt-2">
                <p className="text-sm text-gray-700">Reason: {appointment.reason || "General consultation"}</p>
                {appointment.notes && <p className="text-sm text-gray-700 mt-1">Notes: {appointment.notes}</p>}
              </div>

              <div className="mt-4 flex justify-between gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openDeleteDialog(appointment)}
                  disabled={completingAppointments[appointment.appointmentId]}
                  className="text-red-600 border-red-600 hover:bg-red-100 hover:text-red-700"
                >
                  <Trash className="h-4 w-4 mr-2" />
                  {completingAppointments[appointment.appointmentId] ? "Deleting..." : "Delete"}
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openBanDialog(appointment)}
                  className="text-red-600 border-red-600 hover:bg-red-100 hover:text-red-700"
                >
                  <Ban className="h-4 w-4 mr-2" />
                  Ban
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Delete Appointment</DialogTitle>
            <DialogDescription>
              This message will be sent to {appointmentToManage?.patientName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Textarea
              value={deleteMessage}
              onChange={(e) => setDeleteMessage(e.target.value)}
              className="min-h-[100px]"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={deleteAppointment} 
              disabled={completingAppointments[appointmentToManage?.appointmentId]}
              variant="destructive"
            >
              {completingAppointments[appointmentToManage?.appointmentId] ? "Deleting..." : "Delete Appointment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Ban Dialog */}
      <Dialog open={banDialogOpen} onOpenChange={setBanDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Ban Patient</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              This notification will be sent to {appointmentToManage?.patientName}.
            </p>
            <Textarea
              value={banMessage}
              onChange={(e) => setBanMessage(e.target.value)}
              className="min-h-[100px]"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBanDialogOpen(false)}>Cancel</Button>
            <Button onClick={sendBanNotification} disabled={isSendingSms} variant="destructive">
              {isSendingSms ? "Sending..." : "Ban and Notify"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Files Dialog */}
      <Dialog open={fileDialogOpen} onOpenChange={setFileDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Patient Files</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              {selectedAppointment?.patientName} has uploaded the following files:
            </p>
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {selectedAppointment && hasFiles(selectedAppointment) && selectedAppointment.filePaths.map((filePath, index) => {
                const fileName = filePath.split(/[/\\]/).pop();
                const ext = fileName.split('.').pop().toLowerCase();
                let fileColor = "text-gray-600";
                if (ext === "pdf") fileColor = "text-red-600";
                if (["png", "jpg", "jpeg", "gif"].includes(ext)) fileColor = "text-green-600";
                if (["doc", "docx"].includes(ext)) fileColor = "text-blue-600";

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

export default Ready;