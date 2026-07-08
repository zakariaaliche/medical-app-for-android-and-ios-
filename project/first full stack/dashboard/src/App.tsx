
import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { MainLayout } from "@/components/dashboard/MainLayout";
import Dashboard from "./pages/Dashboard";
import Appointments from "./pages/Appointments";
import History from "./pages/History";
import Ready from "./pages/Ready";
import Banned from "./pages/banned";
import Settings from "./pages/Settings";
import BlacklistedPatients from "./pages/BlacklistedPatients";
import Profile from "./pages/profile";

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainLayout><Dashboard /></MainLayout>} />
          <Route path="/appointments" element={<MainLayout><Appointments /></MainLayout>} />
          <Route path="/history" element={<MainLayout><History /></MainLayout>} />
          <Route path="/Ready" element={<MainLayout><Ready /></MainLayout>} />
          <Route path="/banned" element={<MainLayout><Banned /></MainLayout>} />
          <Route path="/settings" element={<MainLayout><Settings /></MainLayout>} />
          <Route path="/blacklisted" element={<MainLayout><BlacklistedPatients /></MainLayout>} />
          <Route path="/profile" element={<MainLayout><Profile /></MainLayout>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
