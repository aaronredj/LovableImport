
import React, { useState, useEffect } from 'react';
import { StageFile } from "@/api/entities";
import StageCell from './StageCell';
import { ChevronRight } from 'lucide-react';

const STAGES = [
  { key: "inquiry", label: "Inquiry" },
  { key: "insurance", label: "Insurance" },
  { key: "payment", label: "Payment" },
  { key: "agreement", label: "Agreement" },
  { key: "notification", label: "Notification" },
  { key: "clock_in", label: "Clock In" },
  { key: "active", label: "Active" },
  { key: "clock_out", label: "Clock Out" },
  { key: "summary", label: "Summary" },
  { key: "review", label: "Review" }
];

export default function OpportunityCard({ opportunity, onUpdate, isDarkMode = true, fullCellColors = true }) {
  const [files, setFiles] = useState([]);

  useEffect(() => {
    const loadFiles = async () => {
      try {
        const fetchedFiles = await StageFile.filter({ opportunity_id: opportunity.id });
        setFiles(fetchedFiles);
      } catch (error) {
        console.error("Error loading files for opportunity:", error);
      }
    };
    if (opportunity.id) {
      loadFiles();
    }
  }, [opportunity.id]);

  const themeClasses = isDarkMode ? {
    cardBg: 'bg-gray-800/50',
    border: 'border-gray-700/50',
    primaryText: 'text-white',
    secondaryText: 'text-gray-400',
    revenueText: 'text-yellow-400'
  } : {
    cardBg: 'bg-white',
    border: 'border-slate-200',
    primaryText: 'text-slate-900',
    secondaryText: 'text-slate-500',
    revenueText: 'text-amber-700'
  };

  const handleFileUpdate = async () => {
    // This function re-fetches both opportunities and files
    onUpdate(); // Call the parent's onUpdate to refresh opportunity data if needed
    try {
      const fetchedFiles = await StageFile.filter({ opportunity_id: opportunity.id });
      setFiles(fetchedFiles);
    } catch (error) {
      console.error("Error re-loading files after update:", error);
    }
  };

  return (
    <div className={`${themeClasses.cardBg} rounded-xl border ${themeClasses.border} p-4 space-y-4`}>
      {/* Header */}
      <div className="border-b border-gray-700/30 pb-4">
        <div className={`font-bold ${themeClasses.primaryText} text-lg mb-2 leading-tight`}>
          {opportunity.unit_name} - {opportunity.customer_name}
        </div>
        <div className="space-y-1">
          <div className={`text-sm ${themeClasses.secondaryText}`}>{opportunity.customer_email}</div>
          <div className={`text-sm ${themeClasses.secondaryText}`}>{opportunity.customer_phone}</div>
          <div className={`text-lg font-semibold ${themeClasses.revenueText}`}>
            ${(opportunity.total_amount || 0).toLocaleString()}
          </div>
        </div>
      </div>

      {/* Stages Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {STAGES.map(stage => {
          const stageFiles = files.filter(f => f.stage === stage.key);
          return (
            <div key={stage.key} className="space-y-2">
              <div className={`text-xs font-medium ${themeClasses.secondaryText} uppercase tracking-wider flex items-center`}>
                <span>{stage.label}</span>
                <ChevronRight className="w-3 h-3 ml-1 opacity-60" />
              </div>
              <StageCell
                stageKey={stage.key}
                opportunity={opportunity}
                onUpdate={handleFileUpdate}
                isDarkMode={isDarkMode}
                fullCellColors={fullCellColors}
                files={stageFiles}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
