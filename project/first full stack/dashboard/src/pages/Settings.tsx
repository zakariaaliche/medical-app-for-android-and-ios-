
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Settings as SettingsIcon, Clock, CalendarDays } from "lucide-react";
import { toast } from "@/hooks/use-toast";

// Mock initial data
const initialWorkingHours = {
  monday: { start: "09:00", end: "17:00", available: true },
  tuesday: { start: "09:00", end: "17:00", available: true },
  wednesday: { start: "09:00", end: "17:00", available: true },
  thursday: { start: "09:00", end: "17:00", available: true },
  friday: { start: "09:00", end: "17:00", available: true },
  saturday: { start: "10:00", end: "14:00", available: false },
  sunday: { start: "00:00", end: "00:00", available: false },
};

export default function Settings() {
  const [sessionPrice, setSessionPrice] = useState<string>("50");
  const [sessionDuration, setSessionDuration] = useState<string>("30");
  const [workingHours, setWorkingHours] = useState(initialWorkingHours);

  const handleWorkingHourChange = (day: string, field: string, value: string | boolean) => {
    setWorkingHours((prev) => ({
      ...prev,
      [day]: {
        ...prev[day as keyof typeof initialWorkingHours],
        [field]: value,
      },
    }));
  };

  const saveSettings = () => {
    // In a real app, this would save to a database
    console.log({
      sessionPrice,
      sessionDuration,
      workingHours,
    });
    
    toast({
      title: "Settings saved",
      description: "Your changes have been successfully saved.",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Settings</h1>
        <div className="text-sm text-gray-500">
          {new Date().toLocaleDateString("en-US", { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>

      <Tabs defaultValue="schedule">
        <TabsList className="grid w-full max-w-md grid-cols-3 mb-6">
          <TabsTrigger value="schedule">
            <CalendarDays className="mr-2 h-4 w-4" />
            Schedule
          </TabsTrigger>
          <TabsTrigger value="session">
            <Clock className="mr-2 h-4 w-4" />
            Session
          </TabsTrigger>
          <TabsTrigger value="general">
            <SettingsIcon className="mr-2 h-4 w-4" />
            General
          </TabsTrigger>
        </TabsList>

        <TabsContent value="schedule" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Working Hours</CardTitle>
              <CardDescription>
                Set your available working hours for each day of the week
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(workingHours).map(([day, hours]) => (
                  <div key={day} className="grid grid-cols-12 items-center gap-4">
                    <div className="col-span-2">
                      <Label className="capitalize">{day}</Label>
                    </div>
                    <div className="col-span-3">
                      <Label htmlFor={`${day}-start`} className="sr-only">Start Time</Label>
                      <Input
                        id={`${day}-start`}
                        type="time"
                        value={hours.start}
                        onChange={(e) => handleWorkingHourChange(day, "start", e.target.value)}
                        disabled={!hours.available}
                      />
                    </div>
                    <div className="col-span-1 text-center">
                      to
                    </div>
                    <div className="col-span-3">
                      <Label htmlFor={`${day}-end`} className="sr-only">End Time</Label>
                      <Input
                        id={`${day}-end`}
                        type="time"
                        value={hours.end}
                        onChange={(e) => handleWorkingHourChange(day, "end", e.target.value)}
                        disabled={!hours.available}
                      />
                    </div>
                    <div className="col-span-3 flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`${day}-available`}
                        checked={hours.available}
                        onChange={(e) => handleWorkingHourChange(day, "available", e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 focus:ring-medicalblue-500"
                      />
                      <Label htmlFor={`${day}-available`} className="text-sm">Available</Label>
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
                Configure your appointment session details
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="session-price">Session Price ($)</Label>
                    <Input
                      id="session-price"
                      type="number"
                      value={sessionPrice}
                      onChange={(e) => setSessionPrice(e.target.value)}
                      min="0"
                      step="5"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="session-duration">Session Duration (minutes)</Label>
                    <Input
                      id="session-duration"
                      type="number"
                      value={sessionDuration}
                      onChange={(e) => setSessionDuration(e.target.value)}
                      min="5"
                      step="5"
                    />
                  </div>
                </div>
                <div className="pt-4">
                  <Button onClick={saveSettings}>Save Session Settings</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="general" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>
                Manage your general practice settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="notification-time">Reminder Notification Time (hours before appointment)</Label>
                  <Input
                    id="notification-time"
                    type="number"
                    defaultValue="24"
                    min="1"
                    max="72"
                  />
                </div>
                <div className="pt-4">
                  <Button onClick={saveSettings}>Save General Settings</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
