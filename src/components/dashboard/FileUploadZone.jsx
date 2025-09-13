
import React, { useState, useRef } from "react";
import { Upload, X, FileText, Image } from "lucide-react";
import { UploadFile } from "@/api/integrations";
import { StageFile } from "@/api/entities";

export default function FileUploadZone({ opportunityId, stage, onClose, onFileUploaded, isDarkMode = true }) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const themeClasses = isDarkMode ? {
    modalBg: 'bg-gray-800',
    modalBorder: 'border-gray-700',
    title: 'text-white',
    closeButton: 'text-gray-400 hover:text-white',
    dropzone: 'border-gray-600 bg-gray-800/50',
    dropzoneActive: 'border-blue-500 bg-gray-700/50',
    text: 'text-gray-400',
    button: 'bg-blue-600 hover:bg-blue-700',
    uploadIcon: 'text-blue-400'
  } : {
    modalBg: 'bg-white',
    modalBorder: 'border-slate-200',
    title: 'text-slate-900',
    closeButton: 'text-slate-500 hover:text-slate-800',
    dropzone: 'border-slate-300 bg-slate-50',
    dropzoneActive: 'border-blue-500 bg-blue-50',
    text: 'text-slate-500',
    button: 'bg-blue-600 hover:bg-blue-700',
    uploadIcon: 'text-blue-500'
  };

  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => { setIsDragging(false); };
  const handleDrop = (e) => { e.preventDefault(); setIsDragging(false); const files = Array.from(e.dataTransfer.files); if (files.length > 0) { handleFileUpload(files[0]); } };
  const handleFileSelect = () => { fileInputRef.current?.click(); };

  const handleFileUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await UploadFile({ file });
      await StageFile.create({ 
        opportunity_id: opportunityId, 
        stage, 
        file_name: file.name, 
        file_url, 
        file_type: file.type 
      });
      
      // Trigger webhook for file upload
      if (window.triggerWebhook) {
        window.triggerWebhook(
          'file_uploaded',
          opportunityId,
          stage,
          null, // This seems to be a placeholder for a specific `id` if needed
          null, // This seems to be a placeholder for `entityType` if needed
          {
            file_name: file.name,
            file_url: file_url,
            file_type: file.type,
            file_size: file.size
          }
        );
      }
      
      onFileUploaded();
    } catch (error) {
      console.error("File upload error:", error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 transform-none">
        <div className={`${themeClasses.modalBg} rounded-lg shadow-xl p-6 w-full max-w-md border ${themeClasses.modalBorder}`}>
            <div className="flex justify-between items-center mb-4">
                <h4 className={`font-semibold ${themeClasses.title} text-lg`}>Upload File for {stage}</h4>
                <button onClick={onClose} className={themeClasses.closeButton}><X className="w-5 h-5" /></button>
            </div>
            <div
                className={`border-2 border-dashed ${isDragging ? themeClasses.dropzoneActive : themeClasses.dropzone} rounded-lg p-10 text-center transition-all duration-300 ${uploading ? 'opacity-50' : ''}`}
                onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
            >
                <input ref={fileInputRef} type="file" className="hidden" onChange={(e) => e.target.files[0] && handleFileUpload(e.target.files[0])} accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" />
                {uploading ? (
                    <div className={`animate-spin ${themeClasses.uploadIcon}`}><Upload className="w-10 h-10 mx-auto mb-2" /></div>
                ) : (
                    <>
                        <Upload className={`w-10 h-10 ${themeClasses.text} mx-auto mb-3`} />
                        <p className={`text-sm ${themeClasses.text} mb-3`}>Drop files here or click to browse</p>
                        <button onClick={handleFileSelect} className={`${themeClasses.button} text-white rounded-md px-4 py-2 text-sm font-medium`} disabled={uploading}>
                            {uploading ? "Uploading..." : "Select File"}
                        </button>
                    </>
                )}
            </div>
            <p className={`text-xs ${themeClasses.text} text-center mt-3`}>Supports PDF, Images, Documents.</p>
        </div>
    </div>
  );
}
