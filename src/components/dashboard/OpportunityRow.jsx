
import React, { useState, useEffect } from 'react';
import { StageFile } from "@/api/entities";
import StageCell from './StageCell';

const STAGES = [
  "inquiry", "insurance", "payment", "agreement", "notification",
  "clock_in", "active", "clock_out", "summary", "review"
];

export default function OpportunityRow({ opportunity, onUpdate, isDarkMode = true, fullCellColors = true }) {
  const [files, setFiles] = useState([]);
  
  useEffect(() => {
    const loadFiles = async () => {
      try {
        if (opportunity && opportunity.id) {
          const fetchedFiles = await StageFile.filter({ opportunity_id: opportunity.id });
          setFiles(fetchedFiles);
        } else {
          setFiles([]);
        }
      } catch (error) {
        console.error("Error loading files for opportunity:", error);
        setFiles([]);
      }
    };
    
    loadFiles();
  }, [opportunity]);
  
  const themeClasses = isDarkMode ? {
    hoverBg: 'hover:bg-gray-800/40',
    primaryText: 'text-white',
    secondaryText: 'text-gray-400',
    revenueText: 'text-yellow-400',
    cellBg: 'bg-gray-900'
  } : {
    hoverBg: 'hover:bg-slate-100',
    primaryText: 'text-slate-900',
    secondaryText: 'text-slate-700',
    revenueText: 'text-amber-700',
    cellBg: 'bg-white'
  };

  const handleFileUpdate = async () => {
    onUpdate(); 
    try {
        if (opportunity && opportunity.id) {
            const fetchedFiles = await StageFile.filter({ opportunity_id: opportunity.id });
            setFiles(fetchedFiles);
        } else {
            setFiles([]);
        }
    } catch (error) {
        console.error("Error re-fetching files after update:", error);
        setFiles([]);
    }
  };

  return (
    <tr className={`${themeClasses.hoverBg} transition-colors duration-200`} style={{ borderBottom: '2px solid #4B5563' }}>
      {/* Unit & Customer Info */}
      <td className={`w-80 px-6 py-0 align-top ${themeClasses.cellBg}`} style={{ height: '120px', borderRight: '2px solid #4B5563' }}>
        <div className="h-full flex flex-col justify-center py-4">
          <div className={`font-bold ${themeClasses.primaryText} break-words leading-tight mb-2`}>
            {opportunity.unit_name} - {opportunity.customer_name}
          </div>
          <div className="space-y-1">
            <div className={`text-sm ${themeClasses.secondaryText}`}>{opportunity.customer_email}</div>
            <div className={`text-sm ${themeClasses.secondaryText}`}>{opportunity.customer_phone}</div>
            <div className={`text-sm font-semibold ${themeClasses.revenueText}`}>
              ${(opportunity.total_amount || 0).toLocaleString()}
            </div>
          </div>
        </div>
      </td>

      {/* Stage Cells */}
      {STAGES.map((stageKey, index) => {
        const stageFiles = files.filter(f => f.stage === stageKey);
        return (
          <td key={stageKey} className={`w-48 px-0 py-0 align-top`} style={{ 
            height: '120px', 
            borderRight: index < STAGES.length - 1 ? '2px solid #4B5563' : 'none' 
          }}>
            <StageCell
              stageKey={stageKey}
              opportunity={opportunity}
              onUpdate={handleFileUpdate}
              isDarkMode={isDarkMode}
              fullCellColors={fullCellColors}
              files={stageFiles}
            />
          </td>
        );
      })}
    </tr>
  );
}
