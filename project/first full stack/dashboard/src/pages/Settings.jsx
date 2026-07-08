import React, { useState, useEffect } from "react";
import { toast } from "@/components/ui/use-toast";
import API from "@/utils/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalendarDays, Clock } from "lucide-react";

const DAYS_OF_WEEK = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

function Settings() {
  const [sessionPrice, setSessionPrice] = useState("50");
  const [sessionDuration, setSessionDuration] = useState("30");
  const [workingHours, setWorkingHours] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize default working hours structure
  const initializeWorkingHours = () => {
    const defaultHours = {};
    DAYS_OF_WEEK.forEach(day => {
      defaultHours[day] = {
        start: "09:00", // وقت افتراضي
        end: "17:00",   // وقت افتراضي
        available: false // غير متاحة بشكل افتراضي
      };
    });
    return defaultHours;
  };
  

  useEffect(() => {
    const fetchSettings = async () => {
      const doctorId = localStorage.getItem("doctorId");
      if (!doctorId) {
        toast({
          title: "Error",
          description: "Doctor ID is missing. Please log in again.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }
  
      try {
        // Fetch schedule
        const response = await API.get(`/api/schedule/${doctorId}`);
        let scheduleData = [];
        let sessionSettingsData = {};
  
        if (response) {
          if (Array.isArray(response.schedule)) scheduleData = response.schedule;
          if (response.sessionSettings) sessionSettingsData = response.sessionSettings;
        }
  
        const initialHours = initializeWorkingHours();
  
        scheduleData.forEach(({ day, start_time, end_time }) => {
          const d = day.toLowerCase();
          if (DAYS_OF_WEEK.includes(d)) {
            initialHours[d] = {
              start: start_time || "09:00",
              end: end_time || "17:00",
              available: true,
            };
          }
        });
  
        setWorkingHours(initialHours);
  
        // Instead of relying on sessionSettings inside /api/schedule,
        // explicitly fetch session settings from /api/session
        const sessionResponse = await API.get(`/api/session?doctorId=${doctorId}`);
        if (sessionResponse && sessionResponse.sessionPrice) {
          setSessionPrice(sessionResponse.sessionPrice.toString());
        }
        if (sessionResponse && sessionResponse.sessionDuration) {
          setSessionDuration(sessionResponse.sessionDuration.toString());
        }
  
      } catch (error) {
        console.error("Error fetching settings:", error);
        toast({
          title: "No Schedule Found",
          description: "You didn’t create your schedule yet!",
          variant: "default", // Or keep 'destructive' if you want it red
        });
        
        setWorkingHours(initializeWorkingHours());
      } finally {
        setLoading(false);
      }
    };
  
    fetchSettings();
  }, []);
  
  const handleWorkingHourChange = (day, field, value) => {
    setWorkingHours(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value,
      },
    }));
  };

  const saveSettings = async () => {
    const doctorId = localStorage.getItem("doctorId");
  
    if (!doctorId) {
      toast({
        title: "Error",
        description: "Doctor ID is missing. Please log in again.",
        variant: "destructive",
      });
      return;
    }
  
    try {
      console.log("Saving schedule with days:", workingHours);
      
      // Format the working hours data to match what the backend expects
      const availableDays = DAYS_OF_WEEK.filter(day => workingHours[day].available);
      
      const scheduleData = {
        doctorId,
        schedule: availableDays.map(day => ({
          day,
          start_time: workingHours[day].start,
          end_time: workingHours[day].end
        }))
      };
      
      console.log("Sending schedule data to backend:", scheduleData);
      
      await API.post("/api/schedule", scheduleData);
      toast({
        title: "Success",
        description: "Schedule updated successfully.",
      });
    } catch (error) {
      console.error("Error saving schedule:", error);
      toast({
        title: "Error",
        description: "Failed to save schedule.",
        variant: "destructive",
      });
    }
  };
  const fetchSessionSettings = async (doctorId) => {
    try {
      const response = await API.get(`/api/schedule/${doctorId}`);
      if (response?.sessionSettings) {
        const { sessionPrice, sessionDuration } = response.sessionSettings;
        if (sessionPrice) setSessionPrice(sessionPrice.toString());
        if (sessionDuration) setSessionDuration(sessionDuration.toString());
      }
    } catch (error) {
      console.error("Error fetching session settings:", error);
      toast({
        title: "Error",
        description: "Failed to load session settings.",
        variant: "destructive",
      });
    }
  };
  
  const saveSessionSettings = async () => {
    const doctorId = localStorage.getItem("doctorId");
  
    if (!doctorId) {
      toast({
        title: "Error",
        description: "Doctor ID is missing. Please log in again.",
        variant: "destructive",
      });
      return;
    }
  
    try {
      await API.post("/api/session", {
        doctorId,
        sessionPrice,
        sessionDuration
      });
      toast({
        title: "Success",
        description: "Session settings updated.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save session settings.",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading settings...</div>;
  }

  if (!workingHours) {
    return <div className="flex justify-center items-center h-64">Failed to load data</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Doctor Settings</h1>
        <div className="text-sm text-gray-500">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </div>
      </div>

      <Tabs defaultValue="schedule">
        <TabsList className="grid w-full max-w-md grid-cols-2 mb-6">
          <TabsTrigger value="schedule">
            <CalendarDays className="mr-2 h-4 w-4" />
            Schedule
          </TabsTrigger>
          <TabsTrigger value="session">
            <Clock className="mr-2 h-4 w-4" />
            Session
          </TabsTrigger>
        </TabsList>

        <TabsContent value="schedule" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Working Hours</CardTitle>
              <CardDescription>
                Set your weekly availability
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {DAYS_OF_WEEK.map(day => (
                  <div key={day} className="grid grid-cols-12 items-center gap-4">
                    <div className="col-span-2">
                      <Label className="capitalize">{day}</Label>
                    </div>
                    <div className="col-span-3">
                      <Input
                        type="time"
                        value={workingHours[day].start}
                        onChange={(e) => handleWorkingHourChange(day, "start", e.target.value)}
                        disabled={!workingHours[day].available}
                      />
                    </div>
                    <div className="col-span-1 text-center">to</div>
                    <div className="col-span-3">
                      <Input
                        type="time"
                        value={workingHours[day].end}
                        onChange={(e) => handleWorkingHourChange(day, "end", e.target.value)}
                        disabled={!workingHours[day].available}
                      />
                    </div>
                    <div className="col-span-3 flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={workingHours[day].available}
                        onChange={(e) => handleWorkingHourChange(day, "available", e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-medicalblue-600 focus:ring-medicalblue-500"
                      />
                      <Label>Available</Label>
                    </div>
                  </div>
                ))}
                <div className="pt-4">
                  <Button onClick={saveSettings}>Save Schedule</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="session" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Session Settings</CardTitle>
              <CardDescription>
                Configure appointment details
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Session Price (DZD)</Label>
                    <Input
                      type="number"
                      value={sessionPrice}
                      onChange={(e) => setSessionPrice(e.target.value)}
                      min="0"
                      step="5"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Duration (minutes)</Label>
                    <Input
                      type="number"
                      value={sessionDuration}
                      onChange={(e) => setSessionDuration(e.target.value)}
                      min="5"
                      step="5"
                    />
                  </div>
                </div>
                <div className="pt-4">
                  <Button onClick={saveSessionSettings}>Save Settings</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default Settings;