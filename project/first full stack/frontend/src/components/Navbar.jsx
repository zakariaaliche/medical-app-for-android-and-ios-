import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, NavLink } from 'react-router-dom';
import userIcon from '../assets/userIcon.gif';
import doctorIcon from '../assets/doctor.gif';
import logo from '../assets/logo.png';
import { Home, User, Calendar, LogOut, Stethoscope, Info, Menu, X } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userImage = user?.role === 'doctor' ? doctorIcon : userIcon;

  const NavButton = ({ to, children, isActive = false, onClick }) => (
    <button
      onClick={() => {
        if (onClick) onClick();
        else navigate(to);
        setActiveTab(to);
      }}
      className={`flex flex-col items-center py-2 px-4 rounded-lg transition-all duration-200 ${isActive || activeTab === to ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-50 text-gray-600'}`}
    >
      {children}
    </button>
  );

  return (
    <>
      {/* Top App Bar */}
      <div className="bg-white shadow-md relative z-30 sticky top-0">
        <div className="flex items-center justify-between px-4 py-3">
          {/* Logo */}
          <div className="flex items-center">
            <img
              onClick={() => {
                navigate('/');
                setActiveTab('');
              }}
              className="h-10 w-auto cursor-pointer"
              src={logo}
              alt="Logo"
            />
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              {isMobileMenuOpen ? <X size={24} color="#666" /> : <Menu size={24} color="#666" />}
            </button>
          </div>

          {/* Desktop User Section */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                <div className="flex items-center gap-3 bg-gray-100 rounded-full px-3 py-1">
                  <img className="w-8 h-8 rounded-full border-2 border-blue-500" src={userImage} alt="User" />
                  <span className="text-sm font-medium text-gray-700">
                    {user.firstName || user.email}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700 transition-colors"
                >
                  <LogOut size={18} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="bg-blue-500 text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-blue-600 transition-colors"
              >
                Log in
              </button>
            )}
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200 shadow-lg absolute w-full">
            <div className="py-2">
              {user ? (
                <>
                  {/* User Info */}
                  <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
                    <img className="w-10 h-10 rounded-full border-2 border-blue-500" src={userImage} alt="User" />
                    <div>
                      <p className="font-medium text-gray-800">{user.firstName || user.email}</p>
                      <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                    </div>
                  </div>
                  
                  {/* Menu Items */}
                  <div className="py-2">
                    <button
                      onClick={() => { navigate('/'); setIsMobileMenuOpen(false); setActiveTab(''); }}
                      className={`flex items-center gap-3 w-full px-4 py-3 transition-colors ${activeTab === '' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-50'}`}
                    >
                      <Home size={20} />
                      <span>Home</span>
                    </button>
                    
                    <button
                      onClick={() => { navigate('/about'); setIsMobileMenuOpen(false); setActiveTab('/about'); }}
                      className={`flex items-center gap-3 w-full px-4 py-3 transition-colors ${activeTab === '/about' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-50'}`}
                    >
                      <Info size={20} />
                      <span>About</span>
                    </button>

                    {user.role !== 'doctor' ? (
                      <>
                        <button
                          onClick={() => { navigate('/my-profile'); setIsMobileMenuOpen(false); setActiveTab('/my-profile'); }}
                          className={`flex items-center gap-3 w-full px-4 py-3 transition-colors ${activeTab === '/my-profile' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-50'}`}
                        >
                          <User size={20} />
                          <span>My Profile</span>
                        </button>
                        
                        <button
                          onClick={() => { navigate('/my-appointments'); setIsMobileMenuOpen(false); setActiveTab('/my-appointments'); }}
                          className={`flex items-center gap-3 w-full px-4 py-3 transition-colors ${activeTab === '/my-appointments' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-50'}`}
                        >
                          <Calendar size={20} />
                          <span>My Appointments</span>
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => { navigate('/Dashboard'); setIsMobileMenuOpen(false); setActiveTab('/Dashboard'); }}
                        className={`flex items-center gap-3 w-full px-4 py-3 transition-colors ${activeTab === '/Dashboard' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-50'}`}
                      >
                        <Stethoscope size={20} />
                        <span>Doctor Dashboard</span>
                      </button>
                    )}

                    <button
                      onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }}
                      className="flex items-center gap-3 w-full px-4 py-3 hover:bg-gray-50 transition-colors text-red-600"
                    >
                      <LogOut size={20} />
                      <span>Logout</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="py-2">
                  <button
                    onClick={() => { navigate('/'); setIsMobileMenuOpen(false); setActiveTab(''); }}
                    className={`flex items-center gap-3 w-full px-4 py-3 transition-colors ${activeTab === '' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-50'}`}
                  >
                    <Home size={20} />
                    <span>Home</span>
                  </button>
                  
                  <button
                    onClick={() => { navigate('/about'); setIsMobileMenuOpen(false); setActiveTab('/about'); }}
                    className={`flex items-center gap-3 w-full px-4 py-3 transition-colors ${activeTab === '/about' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-50'}`}
                  >
                    <Info size={20} />
                    <span>About</span>
                  </button>

                  <div className="px-4 py-3">
                    <button
                      onClick={() => { navigate('/login'); setIsMobileMenuOpen(false); }}
                      className="bg-blue-500 text-white px-6 py-3 rounded-full text-sm font-medium w-full hover:bg-blue-600 transition-colors"
                    >
                      Log in
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation for Mobile */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-30">
        <div className="flex justify-around items-center py-2 px-2">
          {/* Home */}
          <NavButton to="/" isActive={activeTab === ''}>
            <Home size={24} />
            <span className="text-xs mt-1">Home</span>
          </NavButton>

          {/* About */}
          <NavButton to="/about" isActive={activeTab === '/about'}>
            <Info size={24} />
            <span className="text-xs mt-1">About</span>
          </NavButton>

          {user ? (
            user.role !== 'doctor' ? (
              <>
                {/* Profile */}
                <NavButton to="/my-profile" isActive={activeTab === '/my-profile'}>
                  <User size={24} />
                  <span className="text-xs mt-1">Profile</span>
                </NavButton>

                {/* Appointments */}
                <NavButton to="/my-appointments" isActive={activeTab === '/my-appointments'}>
                  <Calendar size={24} />
                  <span className="text-xs mt-1">Appointments</span>
                </NavButton>
              </>
            ) : (
              <NavButton to="/Dashboard" isActive={activeTab === '/Dashboard'}>
                <Stethoscope size={24} />
                <span className="text-xs mt-1">Dashboard</span>
              </NavButton>
            )
          ) : (
            <NavButton onClick={() => navigate('/login')}>
              <User size={24} />
              <span className="text-xs mt-1">Login</span>
            </NavButton>
          )}

          {/* Logout (only if user is logged in) */}
          {user && (
            <NavButton onClick={handleLogout}>
              <LogOut size={24} color="#dc2626" />
              <span className="text-xs mt-1 text-red-600">Logout</span>
            </NavButton>
          )}
        </div>
      </div>

      {/* Desktop Side Navigation */}
      <div className="hidden md:block fixed left-4 top-1/2 transform -translate-y-1/2 bg-white rounded-2xl shadow-lg border border-gray-200 z-20">
        <div className="flex flex-col p-2 gap-2">
          {/* Home */}
          <NavButton to="/" isActive={activeTab === ''}>
            <Home size={24} />
            <span className="text-xs mt-1">Home</span>
          </NavButton>

          {/* About */}
          <NavButton to="/about" isActive={activeTab === '/about'}>
            <Info size={24} />
            <span className="text-xs mt-1">About</span>
          </NavButton>

          {user ? (
            user.role !== 'doctor' ? (
              <>
                {/* Profile */}
                <NavButton to="/my-profile" isActive={activeTab === '/my-profile'}>
                  <User size={24} />
                  <span className="text-xs mt-1">Profile</span>
                </NavButton>

                {/* Appointments */}
                <NavButton to="/my-appointments" isActive={activeTab === '/my-appointments'}>
                  <Calendar size={24} />
                  <span className="text-xs mt-1">Appointments</span>
                </NavButton>
              </>
            ) : (
              <NavButton to="/Dashboard" isActive={activeTab === '/Dashboard'}>
                <Stethoscope size={24} />
                <span className="text-xs mt-1">Dashboard</span>
              </NavButton>
            )
          ) : (
            <NavButton onClick={() => navigate('/login')}>
              <User size={24} />
              <span className="text-xs mt-1">Login</span>
            </NavButton>
          )}

          {/* Logout (only if user is logged in) */}
          {user && (
            <NavButton onClick={handleLogout}>
              <LogOut size={24} color="#dc2626" />
              <span className="text-xs mt-1 text-red-600">Logout</span>
            </NavButton>
          )}
        </div>
      </div>

      {/* Spacer for bottom navigation on mobile */}
      <div className="md:hidden pb-16"></div>
    </>
  );
};

export default Navbar;