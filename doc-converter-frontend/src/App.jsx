import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  FileText, ImageIcon, Layers, Upload, Loader2, CheckCircle, 
  Zap, FileStack, FileBox, X, Minimize2, Plus, 
  ChevronUp, ChevronDown 
} from 'lucide-react';

// Import the legal pages (Ensure these files exist in your src/pages folder)
import Privacy from './pages/Privacy';
import Terms from './pages/terms';

const TOOLS = [
  { id: 'word', name: 'Word to PDF', color: 'from-blue-600 to-indigo-700', endpoint: 'convert-doc', icon: <FileText size={18} /> },
  { id: 'ppt', name: 'PPT to PDF', color: 'from-orange-500 to-red-600', endpoint: 'convert-doc', icon: <FileStack size={18} /> },
  { id: 'compress-fixed', name: 'Compress to Size', color: 'from-amber-500 to-orange-600', endpoint: 'compress-to-size', icon: <Minimize2 size={18} /> },
  { id: 'image-to-pdf', name: 'Images to PDF', color: 'from-rose-500 to-red-700', endpoint: 'image-tool', icon: <ImageIcon size={18} /> },
  { id: 'merge', name: 'Merge PDF', color: 'from-purple-600 to-fuchsia-700', endpoint: 'merge', icon: <Layers size={18} /> },
];

// Helper: Makes sure the page scrolls to top when switching routes
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

// --- HOME COMPONENT (The Converter) ---
function Home() {
  const [activeTool, setActiveTool] = useState('word');
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState('idle');
  const [targetKB, setTargetKB] = useState(100);
  const fileInputRef = useRef(null);

  const clear = () => { 
    setFiles([]); 
    setStatus('idle'); 
    if (fileInputRef.current) fileInputRef.current.value = ""; 
  };

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files).map(file => ({
      file,
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null
    }));
    if (newFiles.length > 0) {
      setFiles((prev) => [...prev, ...newFiles]);
      e.target.value = ""; 
    }
  };

  const removeFile = (index) => {
    if (files[index].preview) URL.revokeObjectURL(files[index].preview);
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const moveFile = (index, direction) => {
    const newFiles = [...files];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newFiles.length) return;
    [newFiles[index], newFiles[targetIndex]] = [newFiles[targetIndex], newFiles[index]];
    setFiles(newFiles);
  };

  const processFiles = async () => {
    if (files.length === 0) return;
    setStatus('processing');
    const formData = new FormData();
    files.forEach(item => formData.append('files', item.file));
    if (activeTool === 'compress-fixed') formData.append('target_kb', targetKB);

    try {
      const tool = TOOLS.find(t => t.id === activeTool);
      const res = await axios.post(`http://localhost:8000/${tool.endpoint}`, formData, { 
        responseType: 'blob',
        timeout: 90000 
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `GoFileTools_${activeTool}_${Date.now()}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
      setStatus('success');
    } catch (err) { 
      setStatus('idle'); 
      alert("Error: Server processing failed."); 
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 md:px-6 pt-6 md:pt-8 flex flex-col md:grid md:grid-cols-12 gap-6 md:gap-8">
      {/* Sidebar */}
      <div className="md:col-span-4 lg:col-span-3">
        <div className="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-4 no-scrollbar">
          {TOOLS.map(t => (
            <button key={t.id} onClick={() => {setActiveTool(t.id); clear();}} 
              className={`flex-shrink-0 md:flex-shrink-1 w-auto md:w-full p-3 md:p-4 rounded-2xl border transition-all flex items-center gap-3 ${activeTool === t.id ? 'bg-white border-indigo-600 shadow-md ring-1 ring-indigo-600/10' : 'bg-white border-slate-100'}`}>
              <div className={`p-2 rounded-xl bg-gradient-to-br ${t.color} text-white`}>{t.icon}</div>
              <div className="font-bold text-[10px] md:text-xs uppercase tracking-widest text-slate-700 whitespace-nowrap">{t.name}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Conversion Area */}
      <div className="md:col-span-8 lg:col-span-9 mb-10">
        <div className="bg-white rounded-3xl shadow-xl p-5 md:p-10 border border-slate-100 min-h-[500px] flex flex-col">
          {status === 'idle' && (
            <>
              <div className="border-2 border-dashed rounded-[2rem] p-10 md:p-16 text-center relative cursor-pointer hover:bg-indigo-50/20 group mb-6 transition-all border-slate-200">
                <input ref={fileInputRef} type="file" multiple accept={activeTool === 'image-to-pdf' ? "image/*" : ".pdf,.docx,.pptx"} className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileChange} />
                <Upload className="mx-auto text-indigo-600 w-10 h-10 mb-4 group-hover:scale-110" />
                <h3 className="text-lg font-bold uppercase tracking-tighter">Add Files</h3>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-1 italic underline decoration-indigo-200">Click or drag files here</p>
              </div>

              {files.length > 0 && (
                <div className="bg-slate-50 p-4 rounded-2xl border mb-6">
                  <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                    {files.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-3 bg-white border rounded-xl shadow-sm group">
                        {item.preview ? <img src={item.preview} className="w-12 h-12 object-cover rounded-lg" alt="pre" /> : <div className="w-12 h-12 bg-indigo-50 flex items-center justify-center rounded-lg text-indigo-500"><FileText size={20}/></div>}
                        <div className="flex-1 min-w-0"><p className="text-[11px] font-bold truncate">{item.file.name}</p></div>
                        <div className="flex items-center gap-1 opacity-40 group-hover:opacity-100">
                          <button onClick={() => moveFile(idx, 'up')} disabled={idx === 0}><ChevronUp size={16}/></button>
                          <button onClick={() => moveFile(idx, 'down')} disabled={idx === files.length - 1}><ChevronDown size={16}/></button>
                          <button onClick={() => removeFile(idx)} className="text-red-400 ml-1"><X size={16}/></button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="relative mt-4">
                    <input type="file" multiple className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileChange} />
                    <button className="w-full py-3 border-2 border-dashed border-indigo-200 text-indigo-600 rounded-xl text-[10px] font-bold uppercase"><Plus size={14}/> Add More Files</button>
                  </div>
                </div>
              )}

              {activeTool === 'compress-fixed' && (
                <div className="mb-6 p-5 bg-amber-50 rounded-2xl border border-amber-200">
                  <label className="block text-[10px] font-black uppercase text-amber-700 mb-2 tracking-widest px-1">Target Limit (KB)</label>
                  <div className="flex items-center gap-3">
                    <input type="number" value={targetKB} onChange={(e) => setTargetKB(e.target.value)} className="flex-1 p-3 rounded-xl border border-amber-200 font-bold text-sm outline-none focus:ring-4 focus:ring-amber-200 transition-all shadow-inner bg-white" />
                    <span className="font-bold text-amber-700 text-sm">KB</span>
                  </div>
                </div>
              )}

              {/* THE DYNAMIC ACTION BUTTON */}
              <button 
                onClick={processFiles} 
                disabled={files.length === 0} 
                className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-[0_10px_30px_-10px_rgba(79,70,229,0.5)] hover:bg-indigo-700 hover:shadow-indigo-300 transition-all disabled:opacity-30 flex items-center justify-center gap-3 active:scale-[0.98]"
              >
                {activeTool === 'compress-fixed' ? 'OPTIMIZE PDF SIZE' : 
                 activeTool === 'merge' ? 'MERGE ALL FILES' : 
                 activeTool === 'image-to-pdf' ? 'GENERATE PDF FROM IMAGES' :
                 'CONVERT TO PDF'} 
                {/* <Zap size={20} fill="currentColor"/> */}
              </button>
            </>
          )}

          {status === 'processing' && (
            <div className="text-center py-20 flex flex-col items-center">
              <Loader2 className="w-14 h-14 animate-spin text-indigo-600 mb-6" />
              <h2 className="text-xl font-black uppercase tracking-tighter">Processing Document...</h2>
              <p className="text-slate-400 text-[10px] font-bold tracking-widest mt-4 uppercase italic">Please stay on this page</p>
            </div>
          )}

          {status === 'success' && (
            <div className="text-center py-20 animate-in zoom-in duration-300">
              <div className="bg-green-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <CheckCircle size={48} className="text-green-500" />
              </div>
              <h2 className="text-3xl font-[1000] uppercase mb-10 italic">Task Complete!</h2>
              <button onClick={clear} className="px-12 py-4 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-transform">Start New Task</button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

// --- MAIN APP COMPONENT ---
export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900">
        
        {/* Navigation / Header */}
    
<header className="py-4 md:py-6 text-center border-b shadow-sm bg-white sticky top-0 z-50">
  <Link to="/" className="flex items-center justify-center gap-2 px-4 hover:opacity-80 transition-opacity">
    <div className="bg-indigo-600 p-1.5 rounded-lg text-white shadow-lg shadow-indigo-200">
      <FileBox size={20} />
    </div>
    
    {/* UPDATE THIS H1 TAG BELOW */}
    <h1 className="text-2xl md:text-3xl font-[1000] tracking-tighter uppercase italic text-slate-900">
      GOFILE<span className="text-indigo-600 not-italic font-[600]">TOOLS</span>
    </h1>
    
  </Link>
</header>
        {/* Dynamic Routes */}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
        </Routes>

        {/* AdSense Optimized Footer */}
        <footer className="py-12 bg-white border-t mt-auto text-center">
          <div className="flex justify-center flex-wrap gap-8 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
            <Link to="/" className="hover:text-indigo-600 transition-colors">Home</Link>
            <Link to="/privacy" className="hover:text-indigo-600 transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-indigo-600 transition-colors">Terms of Service</Link>
            <Link to="/contact" className="hover:text-indigo-600 transition-colors">Contact Us</Link>
          </div>
          <p className="mt-6 text-[9px] text-slate-300 font-bold uppercase tracking-widest">
            © 2025 GoFileTools • All files deleted within 1 hour
          </p>
          
        </footer>
      </div>
    </Router>
  );
}