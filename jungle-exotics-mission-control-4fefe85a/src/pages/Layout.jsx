

import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Car, BarChart2, Settings, Users, Sun, Moon, Key } from "lucide-react";

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    setIsDarkMode(savedTheme !== 'light');
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    localStorage.setItem('theme', newTheme ? 'dark' : 'light');
    window.dispatchEvent(new Event('themeChanged'));
  };

  const themeClasses = isDarkMode ? {
    background: 'bg-gray-900',
    text: 'text-gray-300',
    cardBg: 'bg-gray-800/50',
    border: 'border-gray-700/50',
    hoverBg: 'hover:bg-gray-800',
    inputBg: 'bg-gray-900',
    inputBorder: 'border-gray-700',
    sidebarBg: 'bg-gray-900/50',
    sidebarBorder: 'border-gray-800',
    headerBg: 'bg-gray-900/80',
    headerBorder: 'border-gray-800'
  } : {
    background: 'bg-slate-50',
    text: 'text-slate-900',
    cardBg: 'bg-white',
    border: 'border-slate-300',
    hoverBg: 'hover:bg-slate-100',
    inputBg: 'bg-white',
    inputBorder: 'border-slate-300',
    sidebarBg: 'bg-white',
    sidebarBorder: 'border-slate-200',
    headerBg: 'bg-white/95',
    headerBorder: 'border-slate-200'
  };

  return (
    <div className={`min-h-screen ${themeClasses.background} ${themeClasses.text} font-sans`}>
      <style>{`
        :root {
          --background: ${isDarkMode ? '#111827' : '#f8fafc'};
          --foreground: ${isDarkMode ? '#F9FAFB' : '#020617'};
          --card: ${isDarkMode ? '#1F2937' : '#FFFFFF'};
          --card-foreground: ${isDarkMode ? '#F9FAFB' : '#020617'};
          --popover: ${isDarkMode ? '#111827' : '#FFFFFF'};
          --popover-foreground: ${isDarkMode ? '#F9FAFB' : '#020617'};
          --primary: #3B82F6;
          --primary-foreground: #F9FAFB;
          --secondary: ${isDarkMode ? '#6B7280' : '#334155'};
          --secondary-foreground: ${isDarkMode ? '#F9FAFB' : '#0f172a'};
          --muted: ${isDarkMode ? '#374151' : '#f1f5f9'};
          --muted-foreground: ${isDarkMode ? '#D1D5DB' : '#475569'};
          --accent: ${isDarkMode ? '#4B5563' : '#e2e8f0'};
          --accent-foreground: ${isDarkMode ? '#F9FAFB' : '#0f172a'};
          --destructive: #EF4444;
          --destructive-foreground: #F9FAFB;
          --border: ${isDarkMode ? '#4B5563' : '#cbd5e1'};
          --input: ${isDarkMode ? '#374151' : '#cbd5e1'};
          --ring: #3B82F6;

          --status-completed-text: ${isDarkMode ? '#34D399' : '#059669'};
          --status-processing-text: ${isDarkMode ? '#FBBF24' : '#d97706'};
          --status-error-text: ${isDarkMode ? '#F87171' : '#dc2626'};
          --status-pending-text: ${isDarkMode ? '#9CA3AF' : '#475569'};

          --table-hover: ${isDarkMode ? 'rgba(31, 41, 55, 0.4)' : '#f8fafc'};
          --table-border: #000000; /* Forced black table borders */
          --revenue-text: ${isDarkMode ? '#FCD34D' : '#b45309'};
          
          --cell-completed-bg: ${isDarkMode ? 'rgba(16, 185, 129, 0.2)' : 'rgba(34, 197, 94, 0.15)'};
          --cell-completed-border: ${isDarkMode ? 'rgba(16, 185, 129, 0.3)' : 'rgba(34, 197, 94, 0.4)'};
          --cell-processing-bg: ${isDarkMode ? 'rgba(251, 191, 36, 0.2)' : 'rgba(251, 191, 36, 0.15)'};
          --cell-processing-border: ${isDarkMode ? 'rgba(251, 191, 36, 0.3)' : 'rgba(251, 191, 36, 0.4)'};
          --cell-error-bg: ${isDarkMode ? 'rgba(248, 113, 113, 0.2)' : 'rgba(248, 113, 113, 0.15)'};
          --cell-error-border: ${isDarkMode ? 'rgba(248, 113, 113, 0.3)' : 'rgba(248, 113, 113, 0.4)'};
          --cell-pending-bg: ${isDarkMode ? 'rgba(107, 114, 128, 0.2)' : 'rgba(148, 163, 184, 0.1)'};
          --cell-pending-border: ${isDarkMode ? 'rgba(107, 114, 128, 0.3)' : 'rgba(148, 163, 184, 0.3)'};
        }
        
        body {
            background-color: var(--background);
            color: var(--foreground);
        }
        
        input[type="date"]::-webkit-calendar-picker-indicator {
            filter: ${isDarkMode ? 'invert(0.8)' : 'invert(0.3)'};
        }
        input[type="date"]::-webkit-calendar-picker-indicator:hover {
            filter: ${isDarkMode ? 'invert(1)' : 'invert(0.1)'};
        }

        .table-scrollbar::-webkit-scrollbar {
          height: 8px;
        }

        .table-scrollbar::-webkit-scrollbar-track {
          background: ${isDarkMode ? '#1f2937' : '#e2e8f0'};
          border-radius: 4px;
        }

        .table-scrollbar::-webkit-scrollbar-thumb {
          background: ${isDarkMode ? '#4b5563' : '#94a3b8'};
          border-radius: 4px;
        }

        .table-scrollbar::-webkit-scrollbar-thumb:hover {
          background: ${isDarkMode ? '#6b7280' : '#64748b'};
        }

        /* Consistent table borders */
        .opportunity-table th,
        .opportunity-table td {
          border-color: var(--table-border) !important;
        }
        
        .opportunity-table tbody tr {
          border-color: var(--table-border) !important;
        }

        /* Ensure stage cells fill full height */
        .stage-cell {
          height: 100%;
          min-height: 120px;
        }
      `}</style>

      <div className="flex h-screen">
        <aside className={`w-20 ${themeClasses.sidebarBg} backdrop-blur-sm border-r ${themeClasses.sidebarBorder} flex flex-col items-center py-6 space-y-8`}>
          <div className="p-2 bg-blue-600/20 rounded-lg">
            <Car className="w-8 h-8 text-blue-500" />
          </div>

          <nav className="flex flex-col items-center space-y-4">
            <Link
              to={createPageUrl("Dashboard")}
              className={`p-3 rounded-lg transition-colors ${
                location.pathname === createPageUrl("Dashboard")
                  ? (isDarkMode ? 'bg-blue-600/30 text-white' : 'bg-blue-100 text-blue-600')
                  : `${isDarkMode ? 'text-gray-400' : 'text-slate-600'} ${themeClasses.hoverBg} hover:text-blue-600`
              }`}
              title="Dashboard"
            >
              <Users className="w-6 h-6" />
            </Link>
            <Link
              to={createPageUrl("Analytics")}
              className={`p-3 rounded-lg transition-colors ${
                location.pathname === createPageUrl("Analytics")
                  ? (isDarkMode ? 'bg-blue-600/30 text-white' : 'bg-blue-100 text-blue-600')
                  : `${isDarkMode ? 'text-gray-400' : 'text-slate-600'} ${themeClasses.hoverBg} hover:text-blue-600`
              }`}
              title="Analytics"
            >
              <BarChart2 className="w-6 h-6" />
            </Link>
            <Link
              to={createPageUrl("ApiManagement")}
              className={`p-3 rounded-lg transition-colors ${
                location.pathname === createPageUrl("ApiManagement")
                  ? (isDarkMode ? 'bg-blue-600/30 text-white' : 'bg-blue-100 text-blue-600')
                  : `${isDarkMode ? 'text-gray-400' : 'text-slate-600'} ${themeClasses.hoverBg} hover:text-blue-600`
              }`}
              title="API Management"
            >
              <Settings className="w-6 h-6" />
            </Link>
            <Link
              to={createPageUrl("ApiDocs")}
              className={`p-3 rounded-lg transition-colors ${
                location.pathname === createPageUrl("ApiDocs")
                  ? (isDarkMode ? 'bg-blue-600/30 text-white' : 'bg-blue-100 text-blue-600')
                  : `${isDarkMode ? 'text-gray-400' : 'text-slate-600'} ${themeClasses.hoverBg} hover:text-blue-600`
              }`}
              title="API Documentation"
            >
              <Key className="w-6 h-6" />
            </Link>
          </nav>
          
          <div className="mt-auto flex flex-col items-center space-y-4">
              <button 
                onClick={toggleTheme}
                className={`p-3 rounded-lg transition-colors ${isDarkMode ? 'text-gray-400 hover:text-white hover:bg-gray-800' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`}
                title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {isDarkMode ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
              </button>
               <div className={`w-10 h-10 rounded-full ${isDarkMode ? 'bg-gray-700' : 'bg-slate-200'} flex items-center justify-center text-lg font-bold ${isDarkMode ? 'text-gray-300' : 'text-slate-700'}`}>
                  JE
              </div>
          </div>
        </aside>

        <div className="flex-1 flex flex-col overflow-hidden">
          <header className={`${themeClasses.headerBg} backdrop-blur-sm border-b ${themeClasses.headerBorder} px-8 py-4`}>
            <h1 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Mission Control</h1>
          </header>
          <main className={`flex-1 overflow-auto p-4 md:p-8 ${themeClasses.background}`}>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

