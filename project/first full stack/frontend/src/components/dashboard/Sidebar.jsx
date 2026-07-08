import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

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
  User,
  MoreHorizontal
} from "lucide-react";

import { Button } from "@/components/ui/button";

const mainNavItems = [
  {
    title: "Dashboard",
    href: "/Dashboard",
    icon: BarChart,
  },
  {
    title: "Upcoming",
    href: "/appointments",
    icon: CalendarDays,
  },
  {
    title: "Ready",
    href: "/Ready",
    icon: CheckCircle,
  },
  {
    title: "More",
    href: "#",
    icon: MoreHorizontal,
    isMore: true
  },
];

const moreNavItems = [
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
    title: "Blacklisted",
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
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [doctorId, setDoctorId] = useState(null);
  const [doctorName, setDoctorName] = useState(null);
  const [specialization, setSpecialization] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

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

  const handleLogout = () => {
    localStorage.removeItem("doctorId");
    localStorage.removeItem("firstName");
    localStorage.removeItem("specialization");
    navigate('/home');
  };

  const toggleMoreMenu = () => {
    setShowMoreMenu(!showMoreMenu);
  };

  const isActiveRoute = (href) => {
    return location.pathname === href;
  };

  return (
    <>
      {/* Top Bar with Doctor Info */}
      <div className="fixed top-0 left-0 right-0 z-40 bg-white shadow-sm border-b border-gray-200">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-sm">Dr</span>
            </div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                MediDash
              </h1>
              <p className="text-xs text-gray-500">
                Dr. {doctorName ? doctorName : "Smith"} • {specialization ? specialization : "Cardiologist"}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            <span className="text-xs text-green-600 font-medium">Online</span>
          </div>
        </div>
      </div>

      {/* More Menu Overlay */}
      {showMoreMenu && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50" onClick={() => setShowMoreMenu(false)}>
          <div className="fixed bottom-20 left-4 right-4 bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
              <h3 className="font-semibold text-gray-800">More Options</h3>
            </div>
            <div className="py-2">
              {moreNavItems.map((item) => (
                <Link
                  key={item.title}
                  to={item.href}
                  onClick={() => setShowMoreMenu(false)}
                  className={cn(
                    "flex items-center px-4 py-3 hover:bg-gray-50 transition-colors",
                    isActiveRoute(item.href) && "bg-blue-50 border-r-4 border-blue-500"
                  )}
                >
                  <div className={cn(
                    "p-2 rounded-lg mr-3",
                    isActiveRoute(item.href) ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-600"
                  )}>
                    <item.icon size={20} />
                  </div>
                  <span className={cn(
                    "font-medium",
                    isActiveRoute(item.href) ? "text-blue-600" : "text-gray-700"
                  )}>
                    {item.title}
                  </span>
                </Link>
              ))}
              <button
                onClick={handleLogout}
                className="flex items-center w-full px-4 py-3 hover:bg-red-50 transition-colors"
              >
                <div className="p-2 rounded-lg mr-3 bg-red-100 text-red-600">
                  <LogOut size={20} />
                </div>
                <span className="font-medium text-red-600">Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 shadow-lg">
        <div className="flex items-center justify-around py-2">
          {mainNavItems.map((item) => {
            const isActive = item.isMore ? false : isActiveRoute(item.href);
            
            if (item.isMore) {
              return (
                <button
                  key={item.title}
                  onClick={toggleMoreMenu}
                  className="flex flex-col items-center py-2 px-3 min-w-0 transition-all duration-200 hover:scale-105 active:scale-95"
                >
                  <div className={cn(
                    "p-2 rounded-xl transition-all duration-200",
                    showMoreMenu ? "bg-blue-500 text-white shadow-lg" : "bg-gray-100 text-gray-600"
                  )}>
                    <item.icon size={20} />
                  </div>
                  <span className={cn(
                    "text-xs font-medium mt-1 transition-colors",
                    showMoreMenu ? "text-blue-600" : "text-gray-600"
                  )}>
                    {item.title}
                  </span>
                </button>
              );
            }

            return (
              <Link
                key={item.title}
                to={item.href}
                className="flex flex-col items-center py-2 px-3 min-w-0 transition-all duration-200 hover:scale-105 active:scale-95"
              >
                <div className={cn(
                  "p-2 rounded-xl transition-all duration-200",
                  isActive 
                    ? "bg-blue-500 text-white shadow-lg" 
                    : "bg-gray-100 text-gray-600 hover:bg-blue-50"
                )}>
                  <item.icon size={20} />
                </div>
                <span className={cn(
                  "text-xs font-medium mt-1 transition-colors truncate",
                  isActive ? "text-blue-600" : "text-gray-600"
                )}>
                  {item.title}
                </span>
                {isActive && (
                  <div className="w-1 h-1 bg-blue-500 rounded-full mt-1"></div>
                )}
              </Link>
            );
          })}
        </div>
      </div>


    </>
  );
}

// Layout wrapper component for your pages
function AndroidLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Content with proper spacing for fixed header and bottom nav */}
      <div className="pt-20 pb-20 px-4">
        {children}
      </div>
    </div>
  );
}

export { Sidebar, AndroidLayout };