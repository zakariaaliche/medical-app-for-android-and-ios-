import { useState } from "react";
import { CalendarDays, MessageSquare, Ban, Trash  } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import API from "@/utils/api";

function ReadyAppointement({ appointment, onStatusChange, showActions = true }) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSendingSms, setIsSendingSms] = useState(false);
  const [smsDialogOpen, setSmsDialogOpen] = useState(false);
  const [banDialogOpen, setBanDialogOpen] = useState(false);
  const [smsMessage, setSmsMessage] = useState("");
  const [banMessage, setBanMessage] = useState("");

  const firstName = appointment.patientName?.split(" ")[0] || "Patient";
  const doctorName = "Martin"; // Replace with real doctor name if available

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
        "sms-sent": `SMS sent to ${appointment.patientName}`
      };

      toast({
        title: newStatus === "done" ? "Appointment Completed" : "Status Updated",
        description: messageMap[newStatus],
        variant: newStatus === "done" || newStatus === "sms-sent" ? "default" : "destructive",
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

  const openSmsDialog = () => {
    const dateLabel = appointment.appointmentDate || appointment.date || "unknown date";
    const timeLabel = appointment.appointmentTime || appointment.time || "unknown time";
    setSmsMessage(`Hello ${firstName}, your appointment with Dr. ${doctorName} is scheduled for ${dateLabel} at ${timeLabel}.`);
    setSmsDialogOpen(true);
  };

  const openBanDialog = () => {
    setBanMessage(`Hello ${firstName}, due to repeated absences, we must remove you from our patient list. Please contact us for any questions.`);
    setBanDialogOpen(true);
  };

  const sendSms = async () => {
    setIsSendingSms(true);

    try {
      const doctorId = localStorage.getItem("doctorId");

      const upcomingAppointmentData = {
        appointmentDate: appointment.appointmentDate || appointment.date,
        appointmentTime: appointment.appointmentTime || appointment.time,
        patientName: appointment.patientName,
        doctorId: doctorId,
        userId: appointment.userId, // Send userId as part of the data
      };

      const appointmentId = appointment.appointmentId;
      if (!appointmentId) {
        throw new Error("Appointment ID is missing");
      }

      // Send SMS and update appointment
      const deleteResponse = await API.delete(`/appointments/${appointmentId}`);
      const response = await API.post("/appointments/upcoming", upcomingAppointmentData);

      toast({
        title: "SMS Sent",
        description: `Reminder sent to ${appointment.patientName} and saved to 'Upcoming' collection.`,
      });

      if (onStatusChange) {
        onStatusChange(appointment.appointmentId, "sms-sent");
      }

      setSmsDialogOpen(false);
    } catch (err) {
      console.error("Error sending SMS:", err);
      toast({
        title: "Error",
        description: "Could not send SMS or save data.",
        variant: "destructive",
      });
    } finally {
      setIsSendingSms(false);
    }
  };
  const sendDeleteNotification = async () => {
    try {
      // Extract userId from the appointment object  
      // Send the ban notification to the backend
  
      // After the user is banned, remove the appointment from the appointments collection
      const appointmentId = appointment.appointmentId;
      if (!appointmentId) {
        throw new Error("Appointment ID is missing");
      }
  
      // Remove the appointment using the appointmentId
      await API.delete(`/appointments/${appointmentId}`);  // Call the delete API endpoint to remove the appointment
  
      // Display a toast and update the appointment status
      toast({
        title: "apointement Deleted",
        description: `Patient ${appointment.patientName} appoinetement has been delted.`,
      });
  
      // Update the appointment status in the parent component (if necessary)
      if (onStatusChange) {
        onStatusChange(appointment.appointmentId, "delted");
      }
  
      // Close the ban dialog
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
  const sendBanNotification = async () => {
    setIsSendingSms(true);
    try {
      // Extract userId from the appointment object
      const userId = appointment.userId["$oid"];  // MongoDB ObjectId is stored like this
  
      // Send the ban notification to the backend
      const response = await API.post(`/ban-user/${userId}`);
  
      // After the user is banned, remove the appointment from the appointments collection
      const appointmentId = appointment.appointmentId;
      if (!appointmentId) {
        throw new Error("Appointment ID is missing");
      }
  
      // Remove the appointment using the appointmentId
      await API.delete(`/appointments/${appointmentId}`);  // Call the delete API endpoint to remove the appointment
  
      // Display a toast and update the appointment status
      toast({
        title: "Patient Banned",
        description: `Patient ${appointment.patientName} has been banned and their appointment has been removed.`,
      });
  
      // Update the appointment status in the parent component (if necessary)
      if (onStatusChange) {
        onStatusChange(appointment.appointmentId, "banned");
      }
  
      // Close the ban dialog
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

  const renderActions = () => {
    if (appointment.isBlacklisted) return null;
  
    return (
      <CardFooter className="bg-gray-50 px-6 py-3 flex gap-4">
        {/* If in the "Ready" tab, show Complete Button */}
        {tab === "ready" ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleStatusChange(appointment.appointmentId, "done")}
            disabled={isUpdating}
            className="w-[110px]"
          >
            Complete
          </Button>
        ) : (
          // Otherwise, show the Send SMS Button
          <Button
            variant="outline"
            size="sm"
            onClick={openSmsDialog}
            disabled={isSendingSms}
            className="w-[110px]"
          >
            <MessageSquare className="h-4 w-4 mr-1" />
            {isSendingSms ? "Sending..." : "Send SMS"}
          </Button>
        )}
  
        {/* Ban Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={openBanDialog}
          disabled={isUpdating}
          className="text-danger border-danger hover:bg-danger-light w-[110px]"
        >
          <Ban className="h-4 w-4 mr-1" />
          Ban
        </Button>
        
      </CardFooter>
    );
  };
  

  return (
    <>
<Card className={`overflow-hidden ${appointment.isBlacklisted ? "border-red-500 bg-red-50" : appointment.smsSent ? "border-green-200 bg-green-50" : ""}`}>
  <CardContent className="card-content p-6">
    <div className="flex justify-between items-start">
      <div>
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-lg">{appointment.patientName}</h3>
        </div>
        <div className="flex items-center mt-2 text-sm text-muted-foreground">
          <CalendarDays className="h-4 w-4 mr-1" />
          <span>{appointment.appointmentDate} • {appointment.appointmentTime}</span>
        </div>
        <p className="mt-3 text-sm break-words">{appointment.notes}</p>
      </div>

      <Badge variant="outline" className="bg-yellow-100 text-yellow-700 border-yellow-300">
        {appointment.status === "pending" ? "Upcoming" : appointment.status}
      </Badge>
    </div>
  </CardContent>

  {/* Footer: buttons */}
  <CardFooter className="card-footer mt-auto bg-gray-50 px-6 py-3 flex gap-4">
  
  <Button
    variant="outline"
    size="sm"
    onClick={openBanDialog}
    disabled={isUpdating}
    className="text-danger border-danger hover:bg-danger-light w-auto"
  >
    <Ban className="h-4 w-4 mr-1" />
    Ban
  </Button>
  <Button
  variant="outline"
  size="sm"
  onClick={sendDeleteNotification}
  disabled={isUpdating}
  className="text-red-600 border-red-600 hover:bg-red-600 hover:text-white w-auto">
  <Trash className="h-6 w-6" />
  Delete
</Button>


  <Button
    variant="outline"
    size="sm"
    onClick={openSmsDialog}
    disabled={isSendingSms}
    className="text-medicalblue-600 border-medicalblue-600 hover:bg-medicalblue-100 w-auto"
  >
    <MessageSquare className="h-4 w-4 mr-1" />
    {isSendingSms ? "Sending..." : "Send SMS"}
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
            <Button onClick={sendSms} disabled={isSendingSms} className="bg-medicalblue-600 hover:bg-medicalblue-700">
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
            <Button onClick={sendBanNotification} disabled={isSendingSms} variant="destructive">
              {isSendingSms ? "Sending..." : "Ban and Notify"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export { ReadyAppointement };
