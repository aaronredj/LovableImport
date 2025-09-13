
import React, { useState } from 'react';
import { CheckCircle, Clock, XCircle, FileText, Paperclip, Shield, DollarSign, FileSignature, Bell, Play, Car, LogOut, File as FileIcon, Star, Send, Upload } from 'lucide-react';
import { Opportunity } from '@/api/entities';
import StageDetailModal from './StageDetailModal';
import FileUploadZone from './FileUploadZone';

const STAGE_ICONS = {
  inquiry: FileText,
  insurance: Shield,
  payment: DollarSign,
  agreement: FileSignature,
  notification: Bell,
  clock_in: Play,
  active: Car,
  clock_out: LogOut,
  summary: FileIcon,
  review: Star,
};

const StatusBadge = ({ status, stageKey, isDarkMode }) => {
  const Icon = status === 'completed' ? CheckCircle : status === 'processing' ? Clock : status === 'error' ? XCircle : STAGE_ICONS[stageKey] || FileText;
  
  const colorClass = 
    status === 'completed' ? (isDarkMode ? 'text-green-400' : 'text-green-700') :
    status === 'processing' ? (isDarkMode ? 'text-yellow-400' : 'text-orange-600') :
    status === 'error' ? (isDarkMode ? 'text-red-400' : 'text-red-600') :
    isDarkMode ? 'text-gray-400' : 'text-slate-600';
    
  const text = status === 'completed' ? 'Completed' : status === 'processing' ? 'Processing' : status === 'error' ? 'Error' : 'Pending';

  return (
    <div className={`flex items-center space-x-2 text-sm font-medium ${colorClass} mb-3`}>
      <Icon className="w-4 h-4" />
      <span>{text}</span>
    </div>
  );
};

export default function StageCell({ stageKey, opportunity, onUpdate, isDarkMode = true, fullCellColors = true, files = [] }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dlExpiration, setDlExpiration] = useState(opportunity.dl_expiration_date || "");
  const [insuranceExpiration, setInsuranceExpiration] = useState(opportunity.insurance_expiration_date || "");

  const status = opportunity.stage_statuses?.[stageKey] || 'pending';

  const themeClasses = isDarkMode ? {
    inputBg: 'bg-gray-900', inputBorder: 'border-gray-600', inputText: 'text-white',
    buttonBg: 'bg-gray-700/50', buttonBorder: 'border-gray-600', buttonText: 'text-white', buttonHover: 'hover:bg-gray-700',
    dropText: 'text-gray-400', errorButton: 'bg-red-600/80 border-red-500/80 hover:bg-red-500'
  } : {
    inputBg: 'bg-white', inputBorder: 'border-slate-300', inputText: 'text-slate-900',
    buttonBg: 'bg-white', buttonBorder: 'border-slate-300', buttonText: 'text-slate-800', buttonHover: 'hover:bg-slate-100',
    dropText: 'text-slate-600', errorButton: 'bg-red-600 border-red-600 hover:bg-red-700'
  };

  // Get background color based on status - FULL CELL BACKGROUNDS
  const getBackgroundColor = () => {
    if (!fullCellColors) {
      return isDarkMode ? 'bg-gray-800/30' : 'bg-gray-50';
    }
    
    switch(status) {
      case 'completed': 
        return isDarkMode ? 'bg-green-900/40' : 'bg-green-100';
      case 'processing': 
        return isDarkMode ? 'bg-yellow-900/40' : 'bg-yellow-100';
      case 'error': 
        return isDarkMode ? 'bg-red-900/40' : 'bg-red-100';
      default: 
        return isDarkMode ? 'bg-gray-800/50' : 'bg-slate-50';
    }
  };

  const handleAction = async (e, action) => {
    e.stopPropagation();
    setLoading(true);
    let updateData = { stage_statuses: { ...opportunity.stage_statuses } };
    try {
      switch (action) {
        case 'approve_insurance':
          updateData.stage_statuses.insurance = 'completed'; updateData.current_stage = 'payment';
          updateData.dl_expiration_date = dlExpiration; updateData.insurance_expiration_date = insuranceExpiration;
          await Opportunity.update(opportunity.id, updateData);
          break;
        case 'deny_insurance':
          updateData.stage_statuses.insurance = 'error'; await Opportunity.update(opportunity.id, updateData);
          break;
        case 'authorize_payment':
          updateData.payment_authorized = true; updateData.stage_statuses.payment = 'processing';
          await Opportunity.update(opportunity.id, updateData);
          break;
        case 'capture_payment':
          updateData.payment_captured = true; updateData.stage_statuses.payment = 'completed';
          updateData.current_stage = 'agreement'; await Opportunity.update(opportunity.id, updateData);
          break;
        case 'send_agreement':
          updateData.stage_statuses.agreement = 'processing'; await Opportunity.update(opportunity.id, updateData);
          setTimeout(async () => {
            const currentOpp = await Opportunity.get(opportunity.id);
            await Opportunity.update(opportunity.id, { contract_signed: true, stage_statuses: { ...currentOpp.stage_statuses, agreement: 'completed' }, current_stage: 'notification' });
            onUpdate();
          }, 5000);
          break;
      }
      onUpdate();
    } catch (err) { 
      console.error(`Action ${action} failed:`, err); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleFileUploaded = () => {
    setShowUpload(false);
    onUpdate();
  };

  const handleUpdate = () => {
    setIsModalOpen(false);
    onUpdate();
  };

  const renderActions = () => {
    switch (stageKey) {
      case 'insurance':
        return status !== 'completed' && (
          <div className="space-y-2">
            <input 
              type="date" 
              value={dlExpiration} 
              onChange={(e) => setDlExpiration(e.target.value)} 
              placeholder="DL Exp" 
              className={`w-full ${themeClasses.inputBg} border ${themeClasses.inputBorder} ${themeClasses.inputText} rounded-md p-2 text-xs`}
              onClick={(e) => e.stopPropagation()}
            />
            <input 
              type="date" 
              value={insuranceExpiration} 
              onChange={(e) => setInsuranceExpiration(e.target.value)} 
              placeholder="Ins Exp" 
              className={`w-full ${themeClasses.inputBg} border ${themeClasses.inputBorder} ${themeClasses.inputText} rounded-md p-2 text-xs`}
              onClick={(e) => e.stopPropagation()}
            />
            <button 
              onClick={(e) => handleAction(e, 'approve_insurance')} 
              disabled={loading || !dlExpiration || !insuranceExpiration} 
              className={`w-full text-xs ${themeClasses.buttonBg} border ${themeClasses.buttonBorder} ${themeClasses.buttonText} rounded-md px-2 py-2 ${themeClasses.buttonHover} disabled:opacity-50`}
            >
              Approve
            </button>
            <button 
              onClick={(e) => handleAction(e, 'deny_insurance')} 
              disabled={loading} 
              className={`w-full text-xs ${themeClasses.errorButton} text-white rounded-md px-2 py-2`}
            >
              Deny
            </button>
          </div>
        );
      case 'payment':
        return (
          <div className="space-y-2">
            <button 
              onClick={(e) => handleAction(e, 'authorize_payment')} 
              disabled={loading || opportunity.payment_authorized} 
              className={`w-full text-xs ${themeClasses.buttonBg} border ${themeClasses.buttonBorder} ${themeClasses.buttonText} rounded-md px-2 py-2 ${themeClasses.buttonHover} disabled:opacity-50`}
            >
              Authorize
            </button>
            <button 
              onClick={(e) => handleAction(e, 'capture_payment')} 
              disabled={loading || !opportunity.payment_authorized || opportunity.payment_captured} 
              className={`w-full text-xs ${themeClasses.buttonBg} border ${themeClasses.buttonBorder} ${themeClasses.buttonText} rounded-md px-2 py-2 ${themeClasses.buttonHover} disabled:opacity-50`}
            >
              Capture Payment
            </button>
          </div>
        );
      case 'agreement':
        return (
          <div className="space-y-2">
            <button 
              onClick={(e) => handleAction(e, 'send_agreement')} 
              disabled={loading || opportunity.stage_statuses?.agreement === 'processing'} 
              className={`w-full text-xs ${themeClasses.buttonBg} border ${themeClasses.buttonBorder} ${themeClasses.buttonText} rounded-md px-2 py-2 ${themeClasses.buttonHover} disabled:opacity-50 flex items-center justify-center space-x-1`}
            >
              <Send className="w-3 h-3" />
              <span>Send Agreement</span>
            </button>
          </div>
        );
      default: 
        return null;
    }
  };

  return (
    <>
      <div 
        className={`stage-cell w-full h-full p-3 cursor-pointer hover:shadow-lg transition-all duration-200 flex flex-col ${getBackgroundColor()}`}
        onClick={() => setIsModalOpen(true)}
        style={{ minHeight: '120px', height: '100%' }}
      >
        <StatusBadge status={status} stageKey={stageKey} isDarkMode={isDarkMode} />
        
        <div className="flex-1">
          {renderActions()}
        </div>
        
        <div className="mt-auto space-y-2">
          {files.length > 0 && (
            <div className="space-y-1">
              {files.slice(0, 2).map((file, index) => (
                <div key={index} className={`text-xs ${themeClasses.inputText} truncate flex items-center space-x-1`}>
                  <FileText className="w-3 h-3 flex-shrink-0" />
                  <span className="truncate">{file.file_name}</span>
                </div>
              ))}
              {files.length > 2 && (
                <div className={`text-xs ${themeClasses.dropText}`}>+{files.length - 2} more files</div>
              )}
            </div>
          )}
          
          <button
            onClick={(e) => { e.stopPropagation(); setShowUpload(true); }}
            className={`w-full text-xs ${themeClasses.dropText} hover:text-blue-500 py-1 flex items-center justify-center space-x-1`}
          >
            <Upload className="w-3 h-3" />
            <span>Drop files</span>
          </button>
        </div>
      </div>
      
      {isModalOpen && (
        <StageDetailModal
          opportunity={opportunity}
          stageKey={stageKey}
          onClose={() => setIsModalOpen(false)}
          onUpdate={handleUpdate}
          isDarkMode={isDarkMode}
          files={files}
        />
      )}
      
      {showUpload && (
        <FileUploadZone
          opportunityId={opportunity.id}
          stage={stageKey}
          onClose={() => setShowUpload(false)}
          onFileUploaded={handleFileUploaded}
          isDarkMode={isDarkMode}
        />
      )}
    </>
  );
}
