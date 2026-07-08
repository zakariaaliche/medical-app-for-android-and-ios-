import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  BarChart,
  CalendarDays,
  History,
  UserX,
  Settings,
  Menu,
  Lock,
  X,
  CheckCircle,
  LogOut,
  User // This is the profile icon
} from "lucide-react";

import { Button } from "@/components/ui/button";

const navItems = [
  {
    title: "Dashboard",
    href: "/",
    icon: BarChart,
  },
  {
    title: "Upcoming",
    href: "/appointments",
    icon: CalendarDays,
  },
  {
    title: "Ready Today",
    href: "/Ready",
    icon: CheckCircle,
  },
  {
    title: "Banned",
    href: "/Banned",
    icon: UserX,
  },
  {
    title: "History",
    href: "/history",
    icon: History,
  },
  {
    title: "Blacklisted Patients",
    href: "/blacklisted",
    icon: Lock,
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
  },
  {
    title: "Profile",
    href: "/Profile",
    icon: User,
  },
];

function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [doctorId, setDoctorId] = useState(null);
  const [doctorName, setDoctorName] = useState(null);
  const [specialization, setSpecialization] = useState(null);

  useEffect(() => {
    const storedDoctorId = localStorage.getItem("doctorId");
    const storedDoctorName = localStorage.getItem("firstName");
    const storedSpecialization = localStorage.getItem("specialization");

    if (storedDoctorId) {
      setDoctorId(storedDoctorId);
    }
    if (storedDoctorName) {
      setDoctorName(storedDoctorName);
    }
    if (storedSpecialization) {
      setSpecialization(storedSpecialization);
    }
  }, []);

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  const handleLogout = () => {
    // Clear local storage
    localStorage.removeItem("doctorId");
    localStorage.removeItem("firstName");
    localStorage.removeItem("specialization");

    // Add any other items that need to be cleared
    
    // Redirect to login page
    window.location.href = `http://localhost:5173`;
  };

  return (
    <div className={cn("flex flex-col h-screen bg-white border-r", 
                      collapsed ? "w-16" : "w-64")}>
      <div className="flex items-center justify-between p-4 border-b">
        {!collapsed && (
          <h1 className="text-xl font-bold text-blue-600">MediDash</h1>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="ml-auto"
        >
          {collapsed ? <Menu size={20} /> : <X size={20} />}
        </Button>
      </div>

      <nav className="flex-1 overflow-y-auto">
        <ul className="py-4 space-y-1">
          {navItems.map((item) => (
            <li key={item.title}>
              <Link
                to={item.href}
                className="flex items-center px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-blue-600"
              >
                <item.icon size={20} />
                {!collapsed && <span className="ml-3">{item.title}</span>}
              </Link>
            </li>
          ))}
          <li>
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-blue-600"
            >
              <LogOut size={20} />
              {!collapsed && <span className="ml-3">Logout</span>}
            </button>
          </li>
        </ul>
      </nav>

      <div className="p-4 border-t">
        {!collapsed && (
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold">
              Dr
            </div>
            <div>
              <p className="font-medium">
                Dr. {doctorName ? doctorName : "Smith"}
              </p>
              <p className="text-xs text-gray-500">
                {specialization ? specialization : "Cardiologist"}
              </p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-10 h-10 mx-auto bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold">
            Dr
          </div>
        )}
      </div>
    </div>
  );
}

export { Sidebar };
