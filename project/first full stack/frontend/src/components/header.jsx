import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { assets } from '../assets/assets';
import API from '../utils/api2';

const Header = () => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [searchType, setSearchType] = useState('all'); // 'all', 'name', 'specialty', 'location'
  
  const navigate = useNavigate();
  const searchRef = useRef(null);
  const suggestionsRef = useRef(null);

  // Load search history from localStorage on component mount
  useEffect(() => {
    const history = JSON.parse(localStorage.getItem('searchHistory') || '[]');
    setSearchHistory(history.slice(0, 5)); // Keep only last 5 searches
  }, []);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchRef.current && 
        !searchRef.current.contains(event.target) &&
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced suggestions fetch
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query.trim().length >= 2) {
        fetchSuggestions(query.trim());
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query, searchType]);

  const fetchSuggestions = async (searchQuery) => {
    try {
      const response = await API.get(`/doctors/suggestions?query=${encodeURIComponent(searchQuery)}&type=${searchType}`);
      if (response.data.success) {
        setSuggestions(response.data.suggestions);
        setShowSuggestions(true);
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    }
  };

  const handleSearch = async (searchQuery = query) => {
    if (searchQuery.trim() === "") return;

    setIsSearching(true);
    setShowSuggestions(false);

    try {
      const response = await API.get(`/doctors/search?query=${encodeURIComponent(searchQuery)}&type=${searchType}`);
      
      if (response.data.success && response.data.doctors.length > 0) {
        // Save to search history
        const newHistory = [searchQuery, ...searchHistory.filter(item => item !== searchQuery)].slice(0, 5);
        setSearchHistory(newHistory);
        localStorage.setItem('searchHistory', JSON.stringify(newHistory));

        navigate('/search', { 
          state: { 
            doctors: response.data.doctors, 
            searchQuery: searchQuery,
            searchType: searchType,
            totalResults: response.data.totalResults || response.data.doctors.length
          } 
        });
      } else {
        alert(`No doctors found matching your search for "${searchQuery}"`);
      }
    } catch (error) {
      console.error('Error during search:', error);
      if (error.response?.status === 429) {
        alert('Too many search requests. Please wait a moment and try again.');
      } else {
        alert('Error while searching for doctors. Please try again.');
      }
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setQuery(suggestion);
    setShowSuggestions(false);
    handleSearch(suggestion);
  };

  const handleInputFocus = () => {
    if (query.trim().length >= 2 && suggestions.length > 0) {
      setShowSuggestions(true);
    } else if (query.trim().length === 0 && searchHistory.length > 0) {
      setShowSuggestions(true);
    }
  };

  const clearSearch = () => {
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const searchTypeOptions = [
    { value: 'all', label: 'All', icon: '🔍' },
    { value: 'name', label: 'Doctor Name', icon: '👨‍⚕️' },
    { value: 'specialty', label: 'Specialty', icon: '🏥' },
    { value: 'location', label: 'Location', icon: '📍' }
  ];

  return (
    <div className="flex flex-col md:flex-row flex-wrap bg-primary rounded-lg px-6 md:px-10 lg:px-20">
      {/*-------- Left Side --------*/}
      <div className="md:w-1/2 flex flex-col items-start justify-center gap-4 py-10 m-auto md:py-[10vw] md:mb-[-30px]">
        <p className="text-3xl md:text-4xl lg:text-5xl text-white font-semibold leading-tight">
          Book Appointment <br /> With trusted doctors
        </p>
        
        <div className="flex flex-col md:flex-row items-center gap-3 text-white text-sm font-light">
          <img className="w-28" src={assets.group_profiles} alt="" />
          <p>
            Simply search by name, specialty, or location to find the perfect doctor
            <br className="hidden sm:block" /> and schedule your appointments effortlessly
          </p>
        </div>

        {/* Search Type Selector */}
        <div className="flex flex-wrap gap-2 mb-2">
          {searchTypeOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setSearchType(option.value)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${
                searchType === option.value
                  ? 'bg-white text-primary shadow-md'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              <span className="mr-1">{option.icon}</span>
              {option.label}
            </button>
          ))}
        </div>

        {/* Enhanced Search Bar */}
        <div className="flex flex-col sm:flex-row gap-3 w-full relative">
          <div className="relative w-full sm:w-96" ref={searchRef}>
            <input
              type="text"
              placeholder={`Search ${searchType === 'all' ? 'doctors by name, specialty, or location' : 
                searchType === 'name' ? 'doctor names' : 
                searchType === 'specialty' ? 'medical specialties' : 
                'cities, states, or countries'}...`}
              className="w-full px-10 py-3 pr-10 rounded-full bg-white text-gray-600 text-sm focus:outline-none focus:ring-2 focus:ring-white/50 hover:scale-105 transition-all duration-300"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              onFocus={handleInputFocus}
              autoComplete="off"
            />
            
            {/* Search Icon */}
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            {/* Clear Button */}
            {query && (
              <button
                onClick={clearSearch}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}

            {/* Suggestions Dropdown */}
            {showSuggestions && (suggestions.length > 0 || (query.trim() === '' && searchHistory.length > 0)) && (
              <div 
                ref={suggestionsRef}
                className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border max-h-60 overflow-y-auto z-50"
              >
                {/* Search History */}
                {query.trim() === '' && searchHistory.length > 0 && (
                  <>
                    <div className="px-4 py-2 text-xs font-semibold text-gray-500 border-b">
                      Recent Searches
                    </div>
                    {searchHistory.map((historyItem, index) => (
                      <button
                        key={`history-${index}`}
                        onClick={() => handleSuggestionClick(historyItem)}
                        className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center text-sm text-gray-700"
                      >
                        <svg className="h-4 w-4 mr-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {historyItem}
                      </button>
                    ))}
                  </>
                )}

                {/* Live Suggestions */}
                {suggestions.length > 0 && (
                  <>
                    {query.trim() === '' && searchHistory.length > 0 && (
                      <div className="border-t"></div>
                    )}
                    <div className="px-4 py-2 text-xs font-semibold text-gray-500 border-b">
                      Suggestions
                    </div>
                    {suggestions.map((suggestion, index) => (
                      <button
                        key={`suggestion-${index}`}
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm text-gray-700"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>

          <button
            onClick={() => handleSearch()}
            disabled={isSearching || query.trim() === ''}
            className={`bg-white text-primary rounded-full px-6 py-3 font-medium transition-all duration-200 min-w-[100px] ${
              isSearching || query.trim() === '' 
                ? 'opacity-50 cursor-not-allowed' 
                : 'hover:bg-gray-100 hover:scale-105 shadow-md'
            }`}
          >
            {isSearching ? (
              <div className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25"></circle>
                  <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" className="opacity-75"></path>
                </svg>
                Searching...
              </div>
            ) : (
              'Search'
            )}
          </button>
        </div>

        <div className="text-xs text-white/80 mt-1 ml-2">
          {searchType === 'all' && "Search by doctor name, specialization, city, state, or country"}
          {searchType === 'name' && "Search by doctor's first name or last name"}
          {searchType === 'specialty' && "Search by medical specialty (e.g., Cardiology, Dermatology)"}
          {searchType === 'location' && "Search by city, state, postal code, or country"}
        </div>
      </div>

      {/*-------- Right Side --------*/}
      <div className="md:w-1/2 relative">
        <img
          className="w-full md:absolute bottom-0 h-auto rounded-lg"
          src={assets.header_img}
          alt="Doctor illustration"
          style={{ marginLeft: '50px', marginTop: '160px' }}
        />
      </div>
    </div>
  );
};

export default Header;