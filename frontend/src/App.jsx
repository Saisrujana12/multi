import React, { useState } from 'react';
import FileUpload from './components/FileUpload';
import DocumentList from './components/DocumentList';
import ChatBot from './components/ChatBot';
import { Database, UploadCloud } from 'lucide-react';

function App() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleUploadSuccess = () => {
    // Trigger a refresh of the document list
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 selection:bg-blue-500/30">
      {/* Header */}
      <header className="border-b border-slate-800 bg-[#0f172a]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-lg">
              <Database className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-300">
              OmniBase
            </h1>
          </div>
          <div className="flex gap-4 text-sm font-medium">
            <a href="https://github.com/chroma-core/chroma" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-slate-200 transition-colors">Powered by ChromaDB</a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16 mt-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium mb-6">
            <UploadCloud className="w-4 h-4" />
            <span>Multi-Modal AI Document System</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6 leading-tight">
            Upload <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400">Anything.</span><br />
            Find Everything.
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto text-lg">
            Store images, audio, PDFs, and more. OmniBase extracts context and builds a vector-searchable memory for your AI applications.
          </p>
        </div>

        {/* Upload Component */}
        <FileUpload onUploadSuccess={handleUploadSuccess} />

        {/* Document List Component */}
        <DocumentList refreshTrigger={refreshTrigger} />
      </main>

      {/* Chat Bot Component */}
      <ChatBot />

      {/* Background decoration */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-blue-900/20 blur-[120px]" />
        <div className="absolute top-[60%] -right-[10%] w-[40%] h-[40%] rounded-full bg-indigo-900/10 blur-[120px]" />
      </div>
    </div>
  );
}

export default App;
