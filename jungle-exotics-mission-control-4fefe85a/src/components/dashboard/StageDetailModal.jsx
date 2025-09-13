
import React, { useState, useEffect } from 'react';
import { Opportunity } from '@/api/entities';
import { StageFile } from '@/api/entities';
import { Upload, CheckCircle, Clock, XCircle, FileText, Send, Paperclip, Download, Shield, DollarSign, FileSignature, Bell, Play, Car, LogOut, File as FileIcon, Star } from 'lucide-react';
import FileUploadZone from './FileUploadZone';

const STAGE_META = {
  inquiry: { icon: FileText, label: "Inquiry" },
  insurance: { icon: Shield, label: "Insurance" },
  payment: { icon: DollarSign, label: "Payment" },
  agreement: { icon: FileSignature, label: "Agreement" },
  notification: { icon: Bell, label: "Notification" },
  clock_in: { icon: Play, label: "Clock In" },
  active: { icon: Car, label: "Active" },
  clock_out: { icon: LogOut, label: "Clock Out" },
  summary: { icon: FileIcon, label: "Summary" },
  review: { icon: Star, label: "Review" },
};

export default function StageDetailModal({ opportunity, stageKey, onClose, onUpdate, isDarkMode, files = [] }) {
  const [loading, setLoading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [dlExpiration, setDlExpiration] = useState(opportunity.dl_expiration_date || "");
  const [insuranceExpiration, setInsuranceExpiration] = useState(opportunity.insurance_expiration_date || "");
  const [viewingFile, setViewingFile] = useState(null);

  const status = opportunity.stage_statuses?.[stageKey] || 'pending';
  const { icon: StageIcon, label: StageLabel } = STAGE_META[stageKey] || { icon: FileText, label: stageKey };

  const themeClasses = isDarkMode ? {
    modalBg: 'bg-gray-800', modalBorder: 'border-gray-700', title: 'text-white', closeButton: 'text-gray-400 hover:text-white',
    inputBg: 'bg-gray-900', inputBorder: 'border-gray-600', inputText: 'text-white', buttonBg: 'bg-gray-700/50',
    buttonBorder: 'border-gray-600', buttonText: 'text-white', buttonHover: 'hover:bg-gray-700',
    secondaryText: 'text-gray-400', errorButton: 'bg-red-600/80 border-red-500/80 hover:bg-red-500',
    fileBg: 'bg-gray-900/50', fileBorder: 'border-gray-700',
  } : {
    modalBg: 'bg-white', modalBorder: 'border-slate-200', title: 'text-slate-900', closeButton: 'text-slate-500 hover:text-slate-800',
    inputBg: 'bg-white', inputBorder: 'border-slate-300', inputText: 'text-slate-800', buttonBg: 'bg-white',
    buttonBorder: 'border-slate-300', buttonText: 'text-slate-700', buttonHover: 'hover:bg-slate-100',
    secondaryText: 'text-slate-500', errorButton: 'bg-red-600 border-red-600 hover:bg-red-700',
    fileBg: 'bg-slate-50', fileBorder: 'border-slate-200',
  };

  const handleAction = async (action) => {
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
        default: break;
      }
      onUpdate();
    } catch (err) { console.error(`Action ${action} failed:`, err); } finally { setLoading(false); }
  };

  const renderActions = () => {
    switch (stageKey) {
      case 'insurance':
        return status !== 'completed' && (
          <div className="space-y-2">
            <input type="date" value={dlExpiration} onChange={e => setDlExpiration(e.target.value)} placeholder="DL Exp" className={`w-full ${themeClasses.inputBg} border ${themeClasses.inputBorder} ${themeClasses.inputText} rounded-md p-2 text-sm`} />
            <input type="date" value={insuranceExpiration} onChange={e => setInsuranceExpiration(e.target.value)} placeholder="Ins Exp" className={`w-full ${themeClasses.inputBg} border ${themeClasses.inputBorder} ${themeClasses.inputText} rounded-md p-2 text-sm`} />
            <button onClick={() => handleAction('approve_insurance')} disabled={loading || !dlExpiration || !insuranceExpiration} className={`w-full text-sm ${themeClasses.buttonBg} border ${themeClasses.buttonBorder} ${themeClasses.buttonText} rounded-md px-2 py-2 ${themeClasses.buttonHover} disabled:opacity-50`}>Approve</button>
            <button onClick={() => handleAction('deny_insurance')} disabled={loading} className={`w-full text-sm ${themeClasses.errorButton} text-white rounded-md px-2 py-2`}>Deny</button>
          </div>
        );
      case 'payment':
        return (
          <div className="space-y-2">
            <button onClick={() => handleAction('authorize_payment')} disabled={loading || opportunity.payment_authorized} className={`w-full text-sm ${themeClasses.buttonBg} border ${themeClasses.buttonBorder} ${themeClasses.buttonText} rounded-md px-2 py-2 ${themeClasses.buttonHover} disabled:opacity-50`}>Authorize</button>
            <button onClick={() => handleAction('capture_payment')} disabled={loading || !opportunity.payment_authorized || opportunity.payment_captured} className={`w-full text-sm ${themeClasses.buttonBg} border ${themeClasses.buttonBorder} ${themeClasses.buttonText} rounded-md px-2 py-2 ${themeClasses.buttonHover} disabled:opacity-50`}>Capture Payment</button>
          </div>
        );
      case 'agreement':
        return (
          <div className="space-y-2">
            <button onClick={() => handleAction('send_agreement')} disabled={loading || opportunity.stage_statuses?.agreement === 'processing'} className={`w-full text-sm ${themeClasses.buttonBg} border ${themeClasses.buttonBorder} ${themeClasses.buttonText} rounded-md px-2 py-2 ${themeClasses.buttonHover} disabled:opacity-50 flex items-center justify-center space-x-2`}>
              <Send className="w-4 h-4" /><span>Send Agreement</span>
            </button>
          </div>
        );
      default: return <p className={`${themeClasses.secondaryText} text-sm`}>No actions for this stage.</p>;
    }
  };

  const isImage = (fileName) => {
    return /\.(jpg|jpeg|png|gif|webp)$/i.test(fileName);
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 transform-none">
        <div className={`${themeClasses.modalBg} rounded-lg shadow-xl p-6 w-full max-w-lg border ${themeClasses.modalBorder} max-h-[90vh] flex flex-col`}>
          <div className="flex justify-between items-center mb-4 border-b pb-4" style={{ borderColor: isDarkMode ? 'var(--border)' : '#e2e8f0' }}>
            <div className="flex items-center space-x-3">
              <StageIcon className={`w-6 h-6 ${themeClasses.title}`} />
              <h3 className={`text-xl font-semibold ${themeClasses.title}`}>{StageLabel} Stage</h3>
            </div>
            <button onClick={onClose} className={themeClasses.closeButton}><XCircle className="w-6 h-6" /></button>
          </div>

          <div className="flex-grow overflow-y-auto pr-2 space-y-6">
            <div>
              <h4 className={`text-md font-semibold ${themeClasses.title} mb-3`}>Actions</h4>
              <div className={`p-4 rounded-lg ${themeClasses.fileBg} border ${themeClasses.fileBorder}`}>
                {renderActions()}
              </div>
            </div>

            <div>
              <h4 className={`text-md font-semibold ${themeClasses.title} mb-3`}>Files ({files.length})</h4>
              <div className={`p-4 rounded-lg ${themeClasses.fileBg} border ${themeClasses.fileBorder}`}>
                <div className="space-y-3 mb-4">
                  {files.map(file => (
                    <div key={file.id} className="flex items-center justify-between p-2 rounded-md hover:bg-gray-700/50 group">
                      {isImage(file.file_name) ? (
                        <div onClick={() => setViewingFile(file.file_url)} className="flex items-center space-x-3 overflow-hidden cursor-pointer w-full">
                          <img src={file.file_url} alt={file.file_name} className="w-10 h-10 rounded object-cover flex-shrink-0" />
                          <span className={`truncate text-sm ${themeClasses.inputText}`}>{file.file_name}</span>
                        </div>
                      ) : (
                        <a href={file.file_url} target="_blank" rel="noopener noreferrer" className="flex items-center space-x-3 overflow-hidden w-full">
                          <FileText className={`w-6 h-6 flex-shrink-0 ${themeClasses.secondaryText}`} />
                          <span className={`truncate text-sm ${themeClasses.inputText}`}>{file.file_name}</span>
                        </a>
                      )}
                      <a href={file.file_url} target="_blank" rel="noopener noreferrer" className={`${themeClasses.buttonHover} p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity`}>
                        <Download className={`w-4 h-4 ${themeClasses.buttonText}`} />
                      </a>
                    </div>
                  ))}
                  {files.length === 0 && <p className={`${themeClasses.secondaryText} text-sm text-center`}>No files uploaded for this stage.</p>}
                </div>
                <button onClick={() => setShowUpload(true)} className={`w-full text-sm ${themeClasses.buttonBg} border ${themeClasses.buttonBorder} ${themeClasses.buttonText} rounded-md px-2 py-2 ${themeClasses.buttonHover} flex items-center justify-center space-x-2`}>
                  <Upload className="w-4 h-4" /><span>Upload File</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {showUpload && <FileUploadZone opportunityId={opportunity.id} stage={stageKey} onClose={() => setShowUpload(false)} onFileUploaded={onUpdate} isDarkMode={isDarkMode} />}
      
      {viewingFile && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-[60] p-4" 
          onClick={() => setViewingFile(null)}
        >
          <img 
            src={viewingFile} 
            alt="File preview"
            className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
          <button 
            className="absolute top-4 right-4 text-white hover:text-gray-300 text-4xl leading-none"
            onClick={() => setViewingFile(null)}
          >
            &times;
          </button>
        </div>
      )}
    </>
  );
}
