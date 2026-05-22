import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FileText, Image, Music, FileArchive, File as FileIcon, Search, Trash2 } from 'lucide-react';

const DocumentList = ({ refreshTrigger }) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await axios.get(`${apiUrl}/documents`);
      setDocuments(response.data.documents || []);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch documents. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [refreshTrigger]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this document?")) return;
    
    try {
      setDeletingId(id);
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      await axios.delete(`${apiUrl}/documents/${id}`);
      setDocuments(documents.filter(doc => doc.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete document.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredDocuments = documents.filter(doc => 
    (doc.metadata?.filename || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (doc.text_snippet || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getFileIcon = (contentType) => {
    if (!contentType) return <FileIcon className="w-8 h-8 text-slate-400" />;
    if (contentType.startsWith('image/')) return <Image className="w-8 h-8 text-emerald-400" />;
    if (contentType.startsWith('audio/')) return <Music className="w-8 h-8 text-purple-400" />;
    if (contentType.startsWith('text/')) return <FileText className="w-8 h-8 text-blue-400" />;
    if (contentType.includes('zip') || contentType.includes('tar') || contentType.includes('rar')) return <FileArchive className="w-8 h-8 text-orange-400" />;
    return <FileIcon className="w-8 h-8 text-slate-400" />;
  };

  if (loading && documents.length === 0) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error && documents.length === 0) {
    return (
      <div className="text-center p-8 bg-red-500/10 border border-red-500/30 rounded-xl">
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="text-center p-12 glass-panel border-dashed">
        <FileIcon className="w-12 h-12 text-slate-500 mx-auto mb-4 opacity-50" />
        <h3 className="text-lg font-medium text-slate-300">No documents yet</h3>
        <p className="text-slate-500 text-sm mt-1">Upload your first file above</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto mt-12 mb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <h2 className="text-2xl font-semibold flex items-center">
          <span className="bg-blue-500 w-2 h-6 rounded-full mr-3"></span>
          Your Repository
        </h2>
        
        <div className="relative">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-blue-500 transition-colors w-full md:w-64"
          />
        </div>
      </div>
      
      {filteredDocuments.length === 0 && documents.length > 0 ? (
        <div className="text-center p-8 text-slate-400">
          No documents match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDocuments.map((doc) => (
          <div key={doc.id} className="glass-panel p-5 hover:border-slate-500 transition-colors group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-slate-800/80 rounded-lg group-hover:scale-110 transition-transform">
                {getFileIcon(doc.metadata?.content_type)}
              </div>
              <span className="text-xs font-mono text-slate-500 px-2 py-1 bg-slate-800 rounded">
                {doc.metadata?.content_type?.split('/')[1] || 'unknown'}
              </span>
            </div>
            
            <h4 className="font-medium text-slate-200 truncate mb-2" title={doc.metadata?.filename}>
              {doc.metadata?.filename || 'Untitled Document'}
            </h4>
            
            <p className="text-sm text-slate-400 line-clamp-3 leading-relaxed">
              {doc.text_snippet || 'No text content available for preview.'}
            </p>
            
            <div className="mt-4 pt-4 border-t border-slate-700/50 flex justify-between items-center text-xs text-slate-500">
              <span className="truncate w-full pr-2">ID: {doc.id.substring(0, 8)}...</span>
              <button 
                onClick={() => handleDelete(doc.id)}
                disabled={deletingId === doc.id}
                className="p-1.5 hover:bg-red-500/10 text-slate-500 hover:text-red-400 rounded transition-colors"
                title="Delete Document"
              >
                {deletingId === doc.id ? (
                  <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
};

export default DocumentList;
