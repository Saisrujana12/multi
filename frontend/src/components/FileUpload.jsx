import React, { useState, useRef } from 'react';
import { Upload, File, X, CheckCircle, Copy, Check } from 'lucide-react';
import axios from 'axios';

const FileUpload = ({ onUploadSuccess }) => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [summary, setSummary] = useState(null);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef(null);

  const handleDrag = function(e) {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = function(e) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setError(null);
    }
  };

  const handleChange = function(e) {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const onButtonClick = () => {
    inputRef.current.click();
  };

  const removeFile = () => {
    setFile(null);
    setError(null);
    setSummary(null);
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await axios.post(`${apiUrl}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      setFile(null);
      setSummary({ text: response.data.summary, filename: response.data.filename });
      if (onUploadSuccess) onUploadSuccess(response.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || "An error occurred during upload.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto my-8">
      <form 
        className={`relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-xl transition-colors duration-200 ease-in-out ${dragActive ? 'border-blue-500 bg-blue-500/10' : 'border-slate-600 bg-slate-800/50 hover:bg-slate-800/80'} ${file ? 'border-green-500/50' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input 
          ref={inputRef}
          type="file" 
          className="hidden" 
          onChange={handleChange} 
        />

        {!file ? (
          <div className="flex flex-col items-center justify-center p-6 text-center">
            <Upload className="w-12 h-12 text-blue-400 mb-4" />
            <h3 className="text-xl font-semibold text-slate-200 mb-2">Upload any file</h3>
            <p className="text-sm text-slate-400 mb-6">Drag and drop your file here or click to browse</p>
            <button 
              type="button"
              className="btn-primary"
              onClick={onButtonClick}
            >
              Select File
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-6 w-full h-full">
            <div className="flex items-center justify-center w-16 h-16 bg-slate-700 rounded-full mb-4 relative">
              <File className="w-8 h-8 text-blue-400" />
              <button 
                type="button"
                className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1 hover:bg-red-600 transition-colors"
                onClick={removeFile}
                disabled={uploading}
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
            <p className="text-lg font-medium text-slate-200 truncate max-w-xs">{file.name}</p>
            <p className="text-sm text-slate-400 mb-6">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            
            <button 
              type="button"
              className={`btn-primary w-32 flex justify-center ${uploading ? 'opacity-70 cursor-not-allowed' : ''}`}
              onClick={handleUpload}
              disabled={uploading}
            >
              {uploading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                'Upload'
              )}
            </button>
          </div>
        )}
      </form>
      {error && (
        <div className="mt-4 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm text-center">
          {error}
        </div>
      )}
      
      {summary && (
        <div className="mt-6 p-6 bg-slate-800/80 border border-emerald-500/30 rounded-xl relative">
          <div className="flex items-center gap-2 mb-4 text-emerald-400">
            <CheckCircle className="w-5 h-5" />
            <h3 className="text-lg font-medium text-slate-200">Upload Successful & Summarized</h3>
          </div>
          <p className="text-sm text-slate-400 mb-2">File: {summary.filename}</p>
          <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700 relative group">
            <button 
              onClick={() => {
                navigator.clipboard.writeText(summary.text);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="absolute top-3 right-3 p-2 bg-slate-800 rounded-md hover:bg-slate-700 transition-colors text-slate-400 hover:text-slate-200"
              title="Copy Summary"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
            <p className="text-slate-300 pr-10 whitespace-pre-wrap">{summary.text}</p>
          </div>
          <button 
            onClick={() => setSummary(null)}
            className="mt-4 text-sm text-blue-400 hover:text-blue-300 transition-colors"
          >
            Upload another file
          </button>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
