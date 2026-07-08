import { useState, useEffect } from "react";
import { CalendarDays, MessageSquare, Ban, Trash, Paperclip, File } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/use-toast";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription 
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import API from "@/utils/api";

function AppointmentCard({ appointment, onStatusChange, showActions = true }) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSendingSms, setIsSendingSms] = useState(false);
  const [smsDialogOpen, setSmsDialogOpen] = useState(false);
  const [banDialogOpen, setBanDialogOpen] = useState(false);
  const [fileDialogOpen, setFileDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [smsMessage, setSmsMessage] = useState("");
  const [banMessage, setBanMessage] = useState("");
  const [deleteMessage, setDeleteMessage] = useState(""); // New state for delete message
  const [selectedFile, setSelectedFile] = useState(null);
  const [showPatientDetails, setShowPatientDetails] = useState(false);

  const firstName = appointment.patientName?.split(" ")[0] || "Patient";
  const doctorName = "Martin"; // Replace with real doctor name if available
  const patientDetails = appointment.patientDetails || {};
  const address = patientDetails.address || {};

  // Check if the appointment has files
  const hasFiles = appointment.filePaths && appointment.filePaths.length > 0;

  // Check if appointment is today when component mounts
  useEffect(() => {
    const checkIfToday = () => {
      const today = new Date();
      const todayString = today.toISOString().split('T')[0];
      const appointmentDate = appointment.appointmentDate || appointment.date;

      let formattedAppointmentDate = appointmentDate;
      if (appointmentDate && appointmentDate.includes('/')) {
        const [month, day, year] = appointmentDate.split('/');
        formattedAppointmentDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
      }
      
      if (formattedAppointmentDate === todayString && appointment.status !== "Ready Today") {
        moveToUpcoming();
      }
    };

    checkIfToday();
  }, [appointment]);

  const handleStatusChange = async (newStatus) => {
    setIsUpdating(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      if (onStatusChange) {
        onStatusChange(appointment.appointmentId, newStatus);
      }

      const messageMap = {
        "done": `Appointment with ${appointment.patientName} marked as completed`,
        "no-show": `${appointment.patientName} marked as absent`,
        "banned": `${appointment.patientName} has been banned`,
        "moved-to-upcoming": `${appointment.patientName}'s appointment moved to Today's list`
      };

      toast({
        title: newStatus === "done" ? "Appointment Completed" : "Status Updated",
        description: messageMap[newStatus],
        variant: newStatus === "done" || newStatus === "moved-to-upcoming" ? "default" : "destructive",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Could not update appointment status.",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  // Modified moveToUpcoming function for AppointmentCard component
  const moveToUpcoming = async () => {
    setIsUpdating(true);
    try {
      const doctorId = localStorage.getItem("doctorId");

      // Get current date in local timezone
      const today = new Date();
      
      // Format today's date as YYYY-MM-DD for comparison
      const todayFormatted = today.toISOString().split('T')[0];
      
      // Get appointment date and format it consistently
      let appointmentDate = appointment.appointmentDate || appointment.date;
      
      // Normalize appointment date to YYYY-MM-DD format for comparison
      let appointmentDateFormatted;
      
      if (appointmentDate.includes('/')) {
        // Handle MM/DD/YYYY format
        const [month, day, year] = appointmentDate.split('/');
        appointmentDateFormatted = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
      } else {
        // Handle YYYY-MM-DD format or attempt to parse other formats
        appointmentDateFormatted = new Date(appointmentDate).toISOString().split('T')[0];
      }
      
      // Check if the appointment is actually for today by comparing only the date portions
      const isAppointmentToday = appointmentDateFormatted === todayFormatted;
      
      if (!isAppointmentToday) {
        // Silently fail without showing any messages
        setIsUpdating(false);
        return;
      }
      
      // Proceed immediately with moving the appointment regardless of time
      submitMoveToUpcoming();
      
    } catch (err) {
      console.error("Error checking appointment date/time:", err);
      // Silently fail without showing any error messages
      setIsUpdating(false);
    }
  };

  // Function to actually submit the appointment move after validation
  const submitMoveToUpcoming = async () => {
    try {
      const doctorId = localStorage.getItem("doctorId");

      const upcomingAppointmentData = {
        appointmentDate: appointment.appointmentDate || appointment.date,
        appointmentTime: appointment.appointmentTime || appointment.time,
        patientName: appointment.patientName,
        doctorId: doctorId,
        userId: appointment.userId,
        filePaths: appointment.filePaths || [],
        patientDetails: patientDetails, // Include patient details when moving
        notes: appointment.notes // Ensure notes are also transferred
      };

      const appointmentId = appointment.appointmentId;
      if (!appointmentId) {
      }

      const deleteResponse = await API.delete(`/appointments/${appointmentId}`);
      const response = await API.post("/appointments/upcoming", upcomingAppointmentData);

      

      if (onStatusChange) {
        onStatusChange(appointment.appointmentId, "moved-to-upcoming");
      }
    } catch (err) {
      
    } finally {
      setIsUpdating(false);
    }
  };

  const openSmsDialog = () => {
    const dateLabel = appointment.appointmentDate || appointment.date || "unknown date";
    const timeLabel = appointment.appointmentTime || appointment.time || "unknown time";
    setSmsMessage(`Hello ${firstName}, your appointment with Dr. ${doctorName} is scheduled for ${dateLabel} at ${timeLabel}.`);
    setSmsDialogOpen(true);
  };

  const openBanDialog = () => {
    setBanMessage(`Hello ${firstName}, due to some reasons, we must remove you from our patient list. Please contact us for any questions.`);
    setBanDialogOpen(true);
  };

  const openFileDialog = (file) => {
    setSelectedFile(file);
    setFileDialogOpen(true);
  };

  const openFile = (filePath) => {
    try {
      let normalizedPath;

      if (filePath.includes('\\')) {
        normalizedPath = filePath.split('\\').pop();
      } 
      else if (filePath.includes('/')) {
        normalizedPath = filePath.split('/').pop();
      } 
      else {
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

  const sendSms = async () => {
    setIsSendingSms(true);

    try {
      toast({
        title: "SMS Sent",
        description: `Reminder sent to ${appointment.patientName}.`,
      });

      setSmsDialogOpen(false);
    } catch (err) {
      console.error("Error sending SMS:", err);
      toast({
        title: "Error",
        description: "Could not send SMS.",
        variant: "destructive",
      });
    } finally {
      setIsSendingSms(false);
    }
  };

  // Open delete confirmation dialog with prepared message
  const showDeleteConfirmation = () => {
    // Set the initial delete message
    setDeleteMessage(`Hello ${firstName}, your appointment scheduled for ${appointment.appointmentDate || appointment.date} at ${appointment.appointmentTime || appointment.time} has been canceled. Please contact us if you have any questions.`);
    setDeleteDialogOpen(true);
  };
  
  // The actual delete operation - only called after confirmation
  const performDelete = async () => {
    setIsUpdating(true);
    try {
      const appointmentId = appointment.appointmentId;
      if (!appointmentId) {
        throw new Error("Appointment ID is missing");
      }
      
      console.log("Deleting appointment with ID:", appointmentId);
      
      // Use fetch directly for more control over the response handling
      const response = await fetch(`http://localhost:5000/appointments/${appointmentId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
          // Add authorization headers if needed
        }
      });
      
      console.log("Delete response status:", response.status);
      
      // Just check HTTP status code, ignoring response body details
      if (response.status >= 200 && response.status < 300) {
        toast({
          title: "Appointment Deleted",
          description: `Patient ${appointment.patientName}'s appointment has been deleted and moved to history.`,
        });
        
        if (onStatusChange) {
          onStatusChange(appointmentId, "deleted");
        }
      } else {
        throw new Error(`Failed to delete appointment. Status: ${response.status}`);
      }
    } catch (err) {
      console.error("Error deleting appointment:", err);
      toast({
        title: "Error",
        description: "Could not delete appointment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
      setDeleteDialogOpen(false); // Close dialog regardless of result
    }
  };

  const sendBanNotification = async () => {
    setIsSendingSms(true);

    try {
      const userId = appointment.userId;
      const doctorId = localStorage.getItem("doctorId");

      const response = await API.post(`/ban-user/${userId}`, {
        doctorId: doctorId,
      });

      const appointmentId = appointment.appointmentId;
      if (!appointmentId) {
        throw new Error("Appointment ID is missing");
      }

      await API.delete(`/appointments/${appointmentId}`);

      toast({
        title: "Patient Banned",
        description: `Patient ${appointment.patientName} has been banned and their appointment has been removed.`,
      });

      if (onStatusChange) {
        onStatusChange(appointment.appointmentId, "banned");
      }

      setBanDialogOpen(false);
    } catch (err) {
      toast({
        title: "Error",
        description: "Could not send ban notification or remove appointment.",
        variant: "destructive",
      });
    } finally {
      setIsSendingSms(false);
    }
  };

  return (
    <>
      <Card className={`overflow-hidden ${appointment.isBlacklisted ? "border-red-500 bg-red-50" : appointment.smsSent ? "border-green-200 bg-green-50" : ""}`}>
        <CardContent className="card-content p-6">
          <div className="flex justify-between items-start">
            <div className="w-full">
              <div className="flex items-center gap-2 justify-between">
                <h3 className="font-semibold text-lg">{appointment.patientName}</h3>

                <div className="flex items-center gap-2">
                  {hasFiles && (
                    <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-300 flex items-center gap-1 cursor-pointer"
                      onClick={() => setFileDialogOpen(true)}>
                      <Paperclip className="h-3 w-3" />
                      {appointment.filePaths.length} {appointment.filePaths.length === 1 ? 'file' : 'files'}
                    </Badge>
                  )}
                  
                  <Badge variant="outline" className="bg-yellow-100 text-yellow-700 border-yellow-300">
                    {appointment.status === "pending" ? "Upcoming" : appointment.status}
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center mt-2 text-sm text-muted-foreground">
                <CalendarDays className="h-4 w-4 mr-1" />
                <span>{appointment.appointmentDate} • {appointment.appointmentTime}</span>
              </div>

              <Button 
                variant="link" 
                size="sm" 
                className="p-0 h-auto text-blue-600 mt-2"
                onClick={() => setShowPatientDetails(!showPatientDetails)}
              >
                {showPatientDetails ? 'Hide patient details' : 'Show patient details'}
              </Button>

              {showPatientDetails && (
                <div className="mt-3 p-3 bg-gray-50 rounded-md">
                  <h4 className="font-medium text-sm mb-2">Patient Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-muted-foreground">Phone</p>
                      <p>{patientDetails.phone || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Gender</p>
                      <p className="capitalize">{patientDetails.gender || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Birth Date</p>
                      <p>{patientDetails.birthDate || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Chifa Number</p>
                      <p>{patientDetails.chifaNumber || 'N/A'}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-muted-foreground">Address</p>
                      <p>
                        {address.street ? `${address.street}, ${address.city}, ${address.state}, ${address.postalCode}, ${address.country}` : 'N/A'}
                      </p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-muted-foreground">Email</p>
                      <p>{patientDetails.email || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              )}

              {appointment.notes && (
                <div className="mt-3">
                  <p className="text-sm font-medium text-muted-foreground">Notes:</p>
                  <p className="text-sm break-words bg-gray-50 p-2 rounded">{appointment.notes}</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>

        <CardFooter className="card-footer mt-auto bg-gray-50 px-6 py-3 flex gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={openBanDialog}
            disabled={isUpdating}
            className="text-red-600 border-red-600 hover:bg-red-100 w-auto"
          >
            <Ban className="h-4 w-4 mr-1" />
            Ban
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={showDeleteConfirmation}
            disabled={isUpdating}
            className="text-red-600 border-red-600 hover:bg-red-100 hover:text-red-700 w-auto"
          >
            <Trash className="h-4 w-4 mr-1" />
            Delete
          </Button>
        </CardFooter>
      </Card>

      {/* SMS Dialog */}
      <Dialog open={smsDialogOpen} onOpenChange={setSmsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Send Reminder SMS</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              This message will be sent to {appointment.patientName}. You can edit it below.
            </p>
            <Textarea
              value={smsMessage}
              onChange={(e) => setSmsMessage(e.target.value)}
              className="min-h-[100px]"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSmsDialogOpen(false)}>Cancel</Button>
            <Button 
              onClick={sendSms} 
              disabled={isSendingSms} 
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {isSendingSms ? "Sending..." : "Send"}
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
              This notification will be sent to {appointment.patientName}.
            </p>
            <Textarea
              value={banMessage}
              onChange={(e) => setBanMessage(e.target.value)}
              className="min-h-[100px]"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBanDialogOpen(false)}>Cancel</Button>
            <Button 
              onClick={sendBanNotification} 
              disabled={isSendingSms} 
              variant="destructive"
            >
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
              {appointment.patientName} has uploaded the following files:
            </p>
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {hasFiles && appointment.filePaths.map((filePath, index) => {
                const fileName = filePath.split('\\').pop();
                const fileExtension = fileName.split('.').pop().toLowerCase();
                
                let fileColor = "text-gray-600";
                if (['pdf'].includes(fileExtension)) fileColor = "text-red-600";
                if (['png', 'jpg', 'jpeg', 'gif'].includes(fileExtension)) fileColor = "text-green-600";
                if (['doc', 'docx'].includes(fileExtension)) fileColor = "text-blue-600";
                
                return (
                  <div key={index} 
                    className="flex items-center p-3 border rounded-md hover:bg-gray-50 cursor-pointer"
                    onClick={() => openFile(filePath)}>
                    <File className={`h-5 w-5 mr-2 ${fileColor}`} />
                    <span className="text-sm font-medium truncate">{fileName}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setFileDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Improved Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Delete Appointment</DialogTitle>
            <DialogDescription>
              This message will be sent to {appointment.patientName}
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
              onClick={performDelete} 
              disabled={isUpdating}
              variant="destructive"
            >
              {isUpdating ? "Deleting..." : "Delete Appointment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export { AppointmentCard };