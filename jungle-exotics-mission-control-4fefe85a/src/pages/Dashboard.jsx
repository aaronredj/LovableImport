
import React, { useState, useEffect } from "react";
import { Opportunity } from "@/api/entities";
import { Plus, Search, Filter, RefreshCw, Grid, List } from "lucide-react";
import OpportunityRow from "../components/dashboard/OpportunityRow";
import OpportunityCard from "../components/dashboard/OpportunityCard";
import DashboardStats from "../components/dashboard/DashboardStats";

const STAGES = [
  "Inquiry", "Insurance", "Payment", "Agreement", "Notification",
  "Clock In", "Active", "Clock Out", "Summary", "Review"
];

export default function Dashboard() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStage, setFilterStage] = useState("all");
  const [showNewOpportunity, setShowNewOpportunity] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(localStorage.getItem('theme') !== 'light');
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'cards'
  const [isMobile, setIsMobile] = useState(false);
  const [fullCellColors, setFullCellColors] = useState(localStorage.getItem('fullCellColors') !== 'false'); // Default true
  const [selectedFiles, setSelectedFiles] = useState([]); // State for files to upload

  useEffect(() => {
    loadOpportunities();
    
    const handleThemeChange = () => {
        setIsDarkMode(localStorage.getItem('theme') !== 'light');
    };

    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth < 1024) {
        setViewMode('cards');
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('themeChanged', handleThemeChange);
    
    return () => {
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('themeChanged', handleThemeChange);
    };
  }, []);

  // Removed the useEffect that set --table-border CSS variable, as it's now hardcoded to black.

  const toggleFullCellColors = () => {
    const newValue = !fullCellColors;
    setFullCellColors(newValue);
    localStorage.setItem('fullCellColors', newValue.toString());
  };

  const loadOpportunities = async () => {
    setLoading(true);
    try {
      const data = await Opportunity.list("-created_date");
      setOpportunities(data);
    } catch (error) {
      console.error("Error loading opportunities:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(prevFiles => {
      // Filter out files that are already selected to avoid duplicates
      const newFiles = files.filter(
        file => !prevFiles.some(existingFile => existingFile.name === file.name && existingFile.size === file.size)
      );
      return [...prevFiles, ...newFiles];
    });
    // Clear the input value so the same file can be re-selected if removed
    e.target.value = '';
  };

  const removeFile = (fileToRemove) => {
    setSelectedFiles(prevFiles => prevFiles.filter(file => file !== fileToRemove));
  };

  const filteredOpportunities = opportunities.filter(opp => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      opp.unit_name?.toLowerCase().includes(searchLower) ||
      opp.customer_name?.toLowerCase().includes(searchLower) ||
      opp.customer_email?.toLowerCase().includes(searchLower);
    
    const stageKey = filterStage.toLowerCase().replace(' ', '_');
    const matchesFilter = filterStage === "all" || opp.current_stage === stageKey;

    return matchesSearch && matchesFilter;
  });

  const themeClasses = isDarkMode ? {
    cardBg: 'bg-gray-800',
    border: 'border-gray-700',
    inputBg: 'bg-gray-900',
    inputBorder: 'border-gray-700',
    inputText: 'text-gray-200',
    inputFocus: 'focus:ring-blue-500 focus:border-blue-500',
    buttonBg: 'bg-gray-700/50',
    buttonBorder: 'border-gray-600',
    buttonText: 'text-gray-300',
    buttonHover: 'hover:bg-gray-700',
    primaryButton: 'bg-blue-600 hover:bg-blue-700',
    modalBg: 'bg-gray-800',
    modalBorder: 'border-gray-700',
    tableText: 'text-gray-300',
    headerText: 'text-gray-400'
  } : {
    cardBg: 'bg-white',
    border: 'border-slate-300',
    inputBg: 'bg-white',
    inputBorder: 'border-slate-300',
    inputText: 'text-slate-900',
    inputFocus: 'focus:ring-blue-500 focus:border-blue-500',
    buttonBg: 'bg-white',
    buttonBorder: 'border-slate-300',
    buttonText: 'text-slate-800',
    buttonHover: 'hover:bg-slate-100',
    primaryButton: 'bg-blue-600 hover:bg-blue-700',
    modalBg: 'bg-white',
    modalBorder: 'border-slate-300',
    tableText: 'text-slate-800',
    headerText: 'text-slate-900'
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <DashboardStats opportunities={opportunities} isDarkMode={isDarkMode} />

      <div className={`${themeClasses.cardBg} rounded-xl p-3 sm:p-4 border ${themeClasses.border}`}>
        <div className="flex flex-col space-y-4 lg:flex-row lg:space-y-0 lg:space-x-4 lg:items-center lg:justify-between">
          <div className="flex-1">
            <div className="relative">
              <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${isDarkMode ? 'text-gray-500' : 'text-slate-500'}`} />
              <input
                type="text"
                placeholder="Search by car, name, email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full ${themeClasses.inputBg} border ${themeClasses.inputBorder} rounded-md pl-10 pr-4 py-2 sm:py-3 text-sm ${themeClasses.inputText} ${themeClasses.inputFocus}`}
              />
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            {!isMobile && (
              <div className="flex gap-1 bg-gray-600/20 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('table')}
                  className={`p-2 rounded text-xs ${viewMode === 'table' ? 'bg-blue-600 text-white' : themeClasses.buttonText}`}
                  title="Table View"
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('cards')}
                  className={`p-2 rounded text-xs ${viewMode === 'cards' ? 'bg-blue-600 text-white' : themeClasses.buttonText}`}
                  title="Card View"
                >
                  <Grid className="w-4 h-4" />
                </button>
              </div>
            )}
            <button
              onClick={toggleFullCellColors}
              className={`p-2 rounded text-xs transition-colors ${fullCellColors ? 'bg-green-600 text-white' : `${themeClasses.buttonBg} ${themeClasses.buttonText} border ${themeClasses.buttonBorder}`}`}
              title={fullCellColors ? "Disable Full Cell Colors" : "Enable Full Cell Colors"}
            >
              <div className="flex items-center space-x-1">
                <div className="w-4 h-4 grid grid-cols-2 gap-0.5">
                  <div className={`rounded-sm ${fullCellColors ? 'bg-white' : 'bg-green-500'}`}></div>
                  <div className={`rounded-sm ${fullCellColors ? 'bg-white' : 'bg-yellow-500'}`}></div>
                  <div className={`rounded-sm ${fullCellColors ? 'bg-white' : 'bg-red-500'}`}></div>
                  <div className={`rounded-sm ${fullCellColors ? 'bg-white' : 'bg-gray-500'}`}></div>
                </div>
              </div>
            </button>
             <button
              onClick={loadOpportunities}
              className={`${themeClasses.buttonBg} border ${themeClasses.buttonBorder} ${themeClasses.buttonText} ${themeClasses.buttonHover} rounded-md p-2 sm:p-3 transition-colors`}
              disabled={loading}
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => {
                setShowNewOpportunity(true);
                setSelectedFiles([]);
              }}
              className={`${themeClasses.primaryButton} text-white rounded-md px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-medium flex items-center justify-center space-x-2 min-h-[44px]`}
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Rental</span>
              <span className="sm:hidden">New</span>
            </button>
          </div>
        </div>
      </div>
      
      {viewMode === 'table' && !isMobile ? (
        <div className={`${themeClasses.cardBg} rounded-xl border-2 border-gray-600 overflow-hidden`}>
          <div className="overflow-x-auto table-scrollbar">
            <table className="w-full min-w-[1600px] table-fixed opportunity-table border-collapse">
              <thead className={`${isDarkMode ? 'bg-gray-900/60' : 'bg-slate-100'}`}>
                <tr>
                  <th className={`w-80 px-6 py-3 text-left text-xs font-medium ${themeClasses.headerText} uppercase tracking-wider`} style={{ borderRight: '2px solid #4B5563' }}>Unit & Customer</th>
                  {STAGES.map((stage, index) => (
                    <th key={stage} className={`w-48 px-4 py-3 text-left text-xs font-medium ${themeClasses.headerText} uppercase tracking-wider`} style={{ borderRight: index < STAGES.length - 1 ? '2px solid #4B5563' : 'none' }}>{stage}</th>
                  ))}
                </tr>
              </thead>
              
              <tbody className="divide-y-0">
                {loading ? (
                  <tr>
                    <td colSpan={11} className={`text-center py-20 ${isDarkMode ? 'text-slate-500' : 'text-slate-600'} ${themeClasses.cardBg}`}>Loading opportunities...</td>
                  </tr>
                ) : filteredOpportunities.length > 0 ? (
                  filteredOpportunities.map(opp => (
                    <OpportunityRow key={opp.id} opportunity={opp} onUpdate={loadOpportunities} isDarkMode={isDarkMode} fullCellColors={fullCellColors} />
                  ))
                ) : (
                  <tr>
                    <td colSpan={11} className={`text-center py-20 ${isDarkMode ? 'text-slate-500' : 'text-slate-600'} ${themeClasses.cardBg}`}>No opportunities found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {loading ? (
            <div className={`text-center py-20 ${isDarkMode ? 'text-slate-500' : 'text-slate-600'}`}>Loading opportunities...</div>
          ) : filteredOpportunities.length > 0 ? (
            filteredOpportunities.map(opp => (
              <OpportunityCard key={opp.id} opportunity={opp} onUpdate={loadOpportunities} isDarkMode={isDarkMode} fullCellColors={fullCellColors} />
            ))
          ) : (
            <div className={`text-center py-20 ${isDarkMode ? 'text-slate-500' : 'text-slate-600'}`}>No opportunities found.</div>
          )}
        </div>
      )}

      {showNewOpportunity && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 transform-none">
          <div className={`${themeClasses.modalBg} rounded-lg shadow-xl p-4 sm:p-6 w-full max-w-md border ${themeClasses.modalBorder} max-h-[90vh] overflow-y-auto`}>
            <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-slate-900'} mb-4`}>New Rental Opportunity</h3>
            
            <form 
              onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.target);
                
                formData.set('current_stage', 'inquiry');
                formData.set('stage_statuses', JSON.stringify({ inquiry: 'completed' }));

                selectedFiles.forEach((file) => {
                  formData.append(`files`, file, file.name);
                });

                try {
                  await Opportunity.create(formData);
                  setShowNewOpportunity(false);
                  setSelectedFiles([]);
                  loadOpportunities();
                } catch (error) {
                  console.error("Error creating opportunity:", error);
                  alert("Failed to create opportunity. Please check console for details.");
                }
              }}
              className="space-y-4"
            >
              <input name="unit_name" placeholder="Vehicle (e.g., Urus Widebody-White)" className={`w-full ${themeClasses.inputBg} border ${themeClasses.inputBorder} rounded-md p-3 text-sm ${themeClasses.inputText} ${themeClasses.inputFocus}`} required />
              <input name="customer_name" placeholder="Customer Name (e.g., Doe, John H)" className={`w-full ${themeClasses.inputBg} border ${themeClasses.inputBorder} rounded-md p-3 text-sm ${themeClasses.inputText} ${themeClasses.inputFocus}`} required />
              <input name="customer_email" type="email" placeholder="Customer Email" className={`w-full ${themeClasses.inputBg} border ${themeClasses.inputBorder} rounded-md p-3 text-sm ${themeClasses.inputText} ${themeClasses.inputFocus}`} required />
              <input name="customer_phone" placeholder="Customer Phone" className={`w-full ${themeClasses.inputBg} border ${themeClasses.inputBorder} rounded-md p-3 text-sm ${themeClasses.inputText} ${themeClasses.inputFocus}`} />
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input name="rental_start_date" type="date" className={`w-full ${themeClasses.inputBg} border ${themeClasses.inputBorder} rounded-md p-3 text-sm ${themeClasses.inputText} ${themeClasses.inputFocus}`} required />
                <input name="rental_end_date" type="date" className={`w-full ${themeClasses.inputBg} border ${themeClasses.inputBorder} rounded-md p-3 text-sm ${themeClasses.inputText} ${themeClasses.inputFocus}`} required />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input name="total_amount" type="number" placeholder="Total Amount" className={`w-full ${themeClasses.inputBg} border ${themeClasses.inputBorder} rounded-md p-3 text-sm ${themeClasses.inputText} ${themeClasses.inputFocus}`} />
                <input name="security_deposit" type="number" placeholder="Security Deposit" className={`w-full ${themeClasses.inputBg} border ${themeClasses.inputBorder} rounded-md p-3 text-sm ${themeClasses.inputText} ${themeClasses.inputFocus}`} />
              </div>

              <div>
                <label htmlFor="files" className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-slate-700'}`}>Upload Documents (Optional)</label>
                <input
                    id="files"
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className={`w-full ${themeClasses.inputBg} border ${themeClasses.inputBorder} rounded-md p-3 text-sm ${themeClasses.inputText} ${themeClasses.inputFocus}
                               file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold
                               ${isDarkMode ? 'file:bg-blue-600 file:text-white file:hover:bg-blue-700' : 'file:bg-blue-50 file:text-blue-700 file:hover:bg-blue-100'}`}
                />
                {selectedFiles.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {selectedFiles.map((file, index) => (
                          <div key={index} className={`relative p-2 border ${themeClasses.border} rounded-md flex flex-col items-center justify-center text-center text-xs ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                              {file.type.startsWith('image/') ? (
                                  <img src={URL.createObjectURL(file)} alt={file.name} className="w-16 h-16 object-cover rounded-md mb-1"
                                       onLoad={(e) => URL.revokeObjectURL(e.target.src)}
                                  />
                              ) : (
                                  <span className={`block w-16 h-16 flex items-center justify-center text-3xl ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>📄</span>
                              )}
                              <p className={`w-full truncate ${isDarkMode ? 'text-gray-300' : 'text-slate-700'}`}>{file.name}</p>
                              <p className={`${isDarkMode ? 'text-gray-500' : 'text-slate-500'}`}>{(file.size / 1024).toFixed(2)} KB</p>
                              <button
                                  type="button"
                                  onClick={() => removeFile(file)}
                                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold leading-none"
                                  title="Remove file"
                              >
                                  x
                              </button>
                          </div>
                      ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3 pt-4">
                <button type="button" onClick={() => {
                  setShowNewOpportunity(false);
                  setSelectedFiles([]);
                }} className={`${themeClasses.buttonBg} ${themeClasses.buttonHover} ${themeClasses.buttonText} border ${themeClasses.buttonBorder} rounded-md px-4 py-2 text-sm font-medium min-h-[44px]`}>Cancel</button>
                <button type="submit" className={`${themeClasses.primaryButton} text-white rounded-md px-4 py-2 text-sm font-medium min-h-[44px]`}>Create Rental</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
