import React, { useState, useEffect } from "react";
import { toast } from "@/components/ui/use-toast";
import API from "@/utils/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalendarDays, Clock, Cog, ArrowLeft } from "lucide-react";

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
          description: "You didn't create your schedule yet!",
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
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="flex flex-col items-center justify-center h-screen px-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600 text-lg">Loading settings...</p>
        </div>
      </div>
    );
  }

  if (!workingHours) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="flex flex-col items-center justify-center h-screen px-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <Cog className="w-8 h-8 text-red-600" />
          </div>
          <p className="text-gray-600 text-lg">Failed to load data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Android-style Header */}
      <div className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center space-x-3">
            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <ArrowLeft className="w-6 h-6 text-gray-700" />
            </button>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Settings</h1>
              <p className="text-sm text-gray-500">Doctor Configuration</p>
            </div>
          </div>
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
            <Cog className="w-5 h-5 text-white" />
          </div>
        </div>
      </div>

      <div className="px-4 py-6 max-w-2xl mx-auto">
        {/* Android-style Tabs */}
        <Tabs defaultValue="schedule" className="w-full">
          <div className="bg-white rounded-xl shadow-sm mb-6 overflow-hidden">
            <TabsList className="grid w-full grid-cols-2 bg-gray-50 p-1 m-1 rounded-lg">
              <TabsTrigger 
                value="schedule" 
                className="flex items-center space-x-2 py-3 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all duration-200"
              >
                <CalendarDays className="w-4 h-4" />
                <span className="font-medium">Schedule</span>
              </TabsTrigger>
              <TabsTrigger 
                value="session"
                className="flex items-center space-x-2 py-3 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all duration-200"
              >
                <Clock className="w-4 h-4" />
                <span className="font-medium">Session</span>
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="schedule" className="space-y-4">
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900">Working Hours</h2>
                <p className="text-sm text-gray-500 mt-1">Set your weekly availability</p>
              </div>
              <div className="p-6 space-y-4">
                {DAYS_OF_WEEK.map(day => (
                  <div key={day} className="bg-gray-50 rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900 capitalize text-lg">{day}</span>
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={workingHours[day].available}
                          onChange={(e) => handleWorkingHourChange(day, "available", e.target.checked)}
                          className="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                        />
                        <span className="text-sm text-gray-600">Available</span>
                      </div>
                    </div>
                    {workingHours[day].available && (
                      <div className="flex items-center space-x-4">
                        <div className="flex-1">
                          <input
                            type="time"
                            value={workingHours[day].start}
                            onChange={(e) => handleWorkingHourChange(day, "start", e.target.value)}
                            className="w-full h-12 px-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                        <span className="text-gray-500 text-sm font-medium">to</span>
                        <div className="flex-1">
                          <input
                            type="time"
                            value={workingHours[day].end}
                            onChange={(e) => handleWorkingHourChange(day, "end", e.target.value)}
                            className="w-full h-12 px-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                <div className="pt-4">
                  <button
                    onClick={saveSettings}
                    className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-md hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200"
                  >
                    Save Schedule
                  </button>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="session" className="space-y-4">
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900">Session Settings</h2>
                <p className="text-sm text-gray-500 mt-1">Configure appointment details</p>
              </div>
              <div className="p-6 space-y-6">
                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Session Price (DZD)
                    </label>
                    <input
                      type="number"
                      value={sessionPrice}
                      onChange={(e) => setSessionPrice(e.target.value)}
                      min="0"
                      step="5"
                      className="w-full h-12 px-4 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                    />
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Duration (minutes)
                    </label>
                    <input
                      type="number"
                      value={sessionDuration}
                      onChange={(e) => setSessionDuration(e.target.value)}
                      min="5"
                      step="5"
                      className="w-full h-12 px-4 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                    />
                  </div>
                </div>
                <div className="pt-4">
                  <button
                    onClick={saveSessionSettings}
                    className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-md hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200"
                  >
                    Save Settings
                  </button>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default Settings;