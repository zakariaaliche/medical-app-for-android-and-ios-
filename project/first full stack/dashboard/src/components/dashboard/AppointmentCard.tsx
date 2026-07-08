
import { useState } from "react";
import { CalendarDays, Check, AlertTriangle, MessageSquare, Ban } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export interface AppointmentData {
  id: string;
  patientName: string;
  date: string;
  time: string;
  reason: string;
  status: "pending" | "done" | "no-show" | "banned" | "sms-sent";
  warnings?: number;
  isBlacklisted?: boolean;
  smsSent?: boolean;
}

interface AppointmentCardProps {
  appointment: AppointmentData;
  onStatusChange?: (id: string, newStatus: "done" | "no-show" | "banned" | "sms-sent") => void;
  showActions?: boolean;
}

export function AppointmentCard({ 
  appointment, 
  onStatusChange,
  showActions = true 
}: AppointmentCardProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSendingSms, setIsSendingSms] = useState(false);
  const [smsDialogOpen, setSmsDialogOpen] = useState(false);
  const [banDialogOpen, setBanDialogOpen] = useState(false);
  const [smsMessage, setSmsMessage] = useState("");
  const [banMessage, setBanMessage] = useState("");

  // Extract first name from patient name (assuming format is "FirstName LastName")
  const firstName = appointment.patientName.split(' ')[0];
  
  // Mock doctor name for the example
  const doctorName = "Martin";

  const handleStatusChange = async (newStatus: "done" | "no-show" | "banned" | "sms-sent") => {
    setIsUpdating(true);
    
    try {
      // Simulate API call with timeout
      await new Promise(resolve => setTimeout(resolve, 500));
      
      if (onStatusChange) {
        onStatusChange(appointment.id, newStatus);
      }
      
      const messageMap = {
        "done": `Appointment with ${appointment.patientName} marked as completed`,
        "no-show": `${appointment.patientName} marked as absent${appointment.warnings ? ` (Warning #${appointment.warnings})` : ''}`,
        "banned": `${appointment.patientName} has been banned after multiple absences`,
        "sms-sent": `SMS sent to ${appointment.patientName}`
      };
      
      const titleMap = {
        "done": "Appointment Completed",
        "no-show": "Absence Recorded",
        "banned": "Patient Banned",
        "sms-sent": "SMS Sent"
      };
      
      toast({
        title: titleMap[newStatus],
        description: messageMap[newStatus],
        variant: newStatus === "done" || newStatus === "sms-sent" ? "default" : "destructive",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Unable to update appointment status",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const openSmsDialog = () => {
    const tomorrow = appointment.date === "Tomorrow" ? "tomorrow" : appointment.date;
    const defaultMessage = `Hello ${firstName}, your appointment with Dr. ${doctorName} is scheduled for ${tomorrow} at ${appointment.time}.`;
    setSmsMessage(defaultMessage);
    setSmsDialogOpen(true);
  };

  const openBanDialog = () => {
    const defaultMessage = `Hello ${firstName}, due to repeated absences, we must remove you from our patient list. For any questions, please contact us directly.`;
    setBanMessage(defaultMessage);
    setBanDialogOpen(true);
  };

  const sendSms = async () => {
    setIsSendingSms(true);
    
    try {
      // In a real app, this would call an SMS API service
      // Simulating API call with timeout
      await new Promise(resolve => setTimeout(resolve, 500));
      
      console.log("SMS sent to patient:", smsMessage);
      
      toast({
        title: "SMS Sent",
        description: `SMS has been sent to ${appointment.patientName}`,
      });

      // Update appointment status to indicate SMS was sent
      if (onStatusChange) {
        onStatusChange(appointment.id, "sms-sent");
      }

      setSmsDialogOpen(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send SMS",
        variant: "destructive",
      });
    } finally {
      setIsSendingSms(false);
    }
  };

  const sendBanNotification = async () => {
    setIsSendingSms(true);
    
    try {
      // In a real app, this would call an SMS API service
      await new Promise(resolve => setTimeout(resolve, 500));
      
      console.log("Ban notification sent to patient:", banMessage);
      
      toast({
        title: "Ban Notification Sent",
        description: `Patient ${appointment.patientName} has been notified of their ban`,
      });
      
      // Update appointment status
      if (onStatusChange) {
        onStatusChange(appointment.id, "banned");
      }

      setBanDialogOpen(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send notification",
        variant: "destructive",
      });
    } finally {
      setIsSendingSms(false);
    }
  };

  // Determine what actions to show based on appointment status
  const renderActions = () => {
    if (appointment.isBlacklisted) return null;
    
    if (appointment.status === "pending") {
      return (
        <CardFooter className="bg-gray-50 px-6 py-3 flex justify-between">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={openSmsDialog}
            disabled={isSendingSms}
            className="text-medicalblue-600 border-medicalblue-600 hover:bg-medicalblue-100"
          >
            <MessageSquare className="h-4 w-4 mr-1" />
            {isSendingSms ? "Sending..." : "Send SMS"}
          </Button>
          
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={openBanDialog}
              disabled={isUpdating}
              className="text-danger border-danger hover:bg-danger-light"
            >
              <Ban className="h-4 w-4 mr-1" />
              Ban
            </Button>
            <Button 
              size="sm" 
              onClick={() => handleStatusChange("done")}
              disabled={isUpdating}
              className="bg-medicalblue-600 hover:bg-medicalblue-700"
            >
              <Check className="h-4 w-4 mr-1" />
              Complete
            </Button>
          </div>
        </CardFooter>
      );
    }
    
    if (appointment.status === "sms-sent" || appointment.smsSent) {
      return (
        <CardFooter className="bg-green-50 px-6 py-3 flex justify-between">
          <p className="text-sm text-green-800">SMS sent to patient</p>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={openBanDialog}
              disabled={isUpdating}
              className="text-danger border-danger hover:bg-danger-light"
            >
              <Ban className="h-4 w-4 mr-1" />
              Ban
            </Button>
            <Button 
              size="sm" 
              onClick={() => handleStatusChange("done")}
              disabled={isUpdating}
              className="bg-medicalblue-600 hover:bg-medicalblue-700"
            >
              <Check className="h-4 w-4 mr-1" />
              Complete
            </Button>
          </div>
        </CardFooter>
      );
    }
    
    return null;
  };

  return (
    <>
      <Card className={`overflow-hidden ${appointment.isBlacklisted ? "border-red-500 bg-red-50" : appointment.smsSent ? "border-green-200 bg-green-50" : ""}`}>
        <CardContent className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-lg">{appointment.patientName}</h3>
                {appointment.warnings && appointment.warnings > 0 && (
                  <Badge variant="outline" className="bg-warning-light text-warning border-warning">
                    {appointment.warnings} warning{appointment.warnings > 1 ? 's' : ''}
                  </Badge>
                )}
                {appointment.isBlacklisted && (
                  <Badge variant="destructive">
                    Banned
                  </Badge>
                )}
                {appointment.smsSent && (
                  <Badge variant="outline" className="bg-green-100 text-green-700 border-green-300">
                    SMS sent
                  </Badge>
                )}
              </div>
              <div className="flex items-center mt-2 text-sm text-muted-foreground">
                <CalendarDays className="h-4 w-4 mr-1" />
                <span>{appointment.date} • {appointment.time}</span>
              </div>
              <p className="mt-3 text-sm">{appointment.reason}</p>
            </div>
            <Badge 
              variant={
                appointment.status === "pending" ? "outline" : 
                appointment.status === "done" ? "default" : 
                appointment.status === "sms-sent" ? "outline" :
                "destructive"
              }
              className={
                appointment.status === "pending" ? "bg-warning-light text-warning border-warning" : 
                appointment.status === "done" ? "bg-success-light text-success border-success" : 
                appointment.status === "sms-sent" ? "bg-green-100 text-green-700 border-green-300" :
                "bg-danger-light"
              }
            >
              {appointment.status === "no-show" ? "Absent" : 
               appointment.status === "done" ? "Completed" : 
               appointment.status === "banned" ? "Banned" :
               appointment.status === "sms-sent" ? "Ready" :
               "Upcoming"}
            </Badge>
          </div>
        </CardContent>
        {showActions && renderActions()}
      </Card>

      {/* SMS Dialog */}
      <Dialog open={smsDialogOpen} onOpenChange={setSmsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Send Reminder SMS</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground mb-2">
                This SMS will be sent to {appointment.patientName}. You can modify the message below.
              </p>
              <p className="text-sm text-muted-foreground mb-2">
                <strong>Note:</strong> An automatic reminder will also be sent 24 hours before the appointment.
              </p>
              <Textarea 
                value={smsMessage} 
                onChange={(e) => setSmsMessage(e.target.value)}
                className="min-h-[120px]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSmsDialogOpen(false)}>Cancel</Button>
            <Button 
              onClick={sendSms} 
              disabled={isSendingSms}
              className="bg-medicalblue-600 hover:bg-medicalblue-700"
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
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground mb-2">
                You are about to ban {appointment.patientName}. A notification SMS will be sent.
              </p>
              <Textarea 
                value={banMessage} 
                onChange={(e) => setBanMessage(e.target.value)}
                className="min-h-[120px]"
              />
            </div>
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
    </>
  );
}
