import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { 
  BarChart, 
  CalendarDays,
  History,
  UserX,
  Settings,
  Menu, 
  X 
} from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
  {
    title: "Dashboard",
    href: "/",
    icon: BarChart,
  },
  {
    title: "Appointments",
    href: "/appointments",
    icon: CalendarDays,
  },
  {
    title: "History",
    href: "/history",
    icon: History,
  },
  {
    title: "Blacklisted Patients",
    href: "/blacklisted",
    icon: UserX,
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
  },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  return (
    <div
      className={cn(
        "h-screen bg-white border-r border-gray-200 transition-all duration-300 flex flex-col",
        collapsed ? "w-20" : "w-64"
      )}
    >
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        {!collapsed && (
          <h1 className="text-xl font-bold text-medicalblue-700">MediDash</h1>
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

      <div className="flex flex-col flex-1 py-6 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <Link
            key={item.href}
            to={item.href}
            className={cn(
              "flex items-center py-3 px-4 text-gray-600 hover:bg-gray-100 rounded-lg mx-2",
              location.pathname === item.href && "bg-medicalblue-50 text-medicalblue-700 font-medium"
            )}
          >
            <item.icon className={cn("flex-shrink-0", collapsed ? "w-6 h-6 mx-auto" : "w-5 h-5 mr-3")} />
            {!collapsed && <span>{item.title}</span>}
          </Link>
        ))}
      </div>

      <div className="p-4 border-t border-gray-200">
        {!collapsed && (
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-medicalblue-100 flex items-center justify-center">
              <span className="text-medicalblue-700 font-medium">Dr</span>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">Dr. Smith</p>
              <p className="text-xs text-gray-500">Cardiologist</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-10 h-10 mx-auto rounded-full bg-medicalblue-100 flex items-center justify-center">
            <span className="text-medicalblue-700 font-medium">Dr</span>
          </div>
        )}
      </div>
    </div>
  );
}
