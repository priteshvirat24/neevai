"use client";

import React, { useState, useEffect, useRef } from 'react';

export default function AnalysisViewer() {
  const [projectId, setProjectId] = useState<number | null>(null);
  const [documents, setDocuments] = useState<any[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<any>(null);
  const [issues, setIssues] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [rfiGenerated, setRfiGenerated] = useState(false);

  // Advanced UI State
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [sidebarWidth, setSidebarWidth] = useState(380);
  const isResizing = useRef(false);
  const [expandedIssueId, setExpandedIssueId] = useState<number | null>(null);
  const [highlightedIssueId, setHighlightedIssueId] = useState<number | null>(null);

  // Initialize or fetch project
  useEffect(() => {
    fetch("http://localhost:8080/api/projects")
      .then(res => res.json())
      .then(data => {
        if (data && data.length > 0) {
           setProjectId(data[0].id);
        } else {
           fetch("http://localhost:8080/api/projects", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ name: "Demo Blueprint Project", description: "Created automatically" })
           })
           .then(res => res.json())
           .then(newProj => setProjectId(newProj.id))
           .catch(console.error);
        }
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    // Polling simulation for Document states
    const interval = setInterval(() => {
      if (projectId) {
         fetch(`http://localhost:8080/api/documents/project/${projectId}`)
           .then(res => res.ok ? res.json() : [])
           .then(data => setDocuments(Array.isArray(data) ? data : []))
           .catch(() => {});
      }
        
      if (selectedDoc) {
        fetch(`http://localhost:8080/api/issues/document/${selectedDoc.id}`)
          .then(res => res.ok ? res.json() : [])
          .then(data => setIssues(Array.isArray(data) ? data : []))
          .catch(() => {});
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [projectId, selectedDoc]);

  // Fetch PDF as Blob to bypass iframe restrictions
  useEffect(() => {
    if (selectedDoc) {
      setPdfUrl(null);
      fetch(`http://localhost:8080/api/documents/${selectedDoc.id}/download`)
        .then(res => res.blob())
        .then(blob => {
          const url = URL.createObjectURL(blob);
          setPdfUrl(url);
        })
        .catch(console.error);
    }
  }, [selectedDoc]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || !projectId) {
       alert("No file selected or project not initialized.");
       return;
    }
    setIsUploading(true);
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append("file", file);
    formData.append("projectId", projectId.toString());

    try {
      await fetch("http://localhost:8080/api/documents/upload", {
        method: "POST",
        body: formData,
      });
      alert("Uploaded successfully! Background AI analysis started.");
    } catch (err) {
      alert("Upload failed.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleGenerateRFI = async () => {
    if (issues.length === 0) {
        alert("No issues detected to generate an RFI.");
        return;
    }
    setRfiGenerated(true);
    try {
        const issueId = issues[0].id;
        const res = await fetch(`http://localhost:8080/api/integration/rfi/${issueId}`, { method: 'POST' });
        if (res.ok) {
            alert("Draft RFI Document Generated Successfully! Ready to send to Architect.");
        } else {
            alert("Failed to generate RFI.");
        }
    } catch (e) {
        alert("Error connecting to integration service.");
    } finally {
        setRfiGenerated(false);
    }
  };

  // Resizable Panel Logic
  const handleMouseDown = (e: React.MouseEvent) => {
    isResizing.current = true;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    // Prevent iframe pointer events while dragging
    document.body.style.pointerEvents = 'none';
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isResizing.current) return;
    const newWidth = document.body.clientWidth - e.clientX - 24; // 24 is padding
    if (newWidth > 250 && newWidth < 800) {
      setSidebarWidth(newWidth);
    }
  };

  const handleMouseUp = () => {
    isResizing.current = false;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
    document.body.style.pointerEvents = 'auto';
  };

  const toggleIssue = (id: number) => {
    setExpandedIssueId(prev => prev === id ? null : id);
  };

  const viewInDrawing = (e: React.MouseEvent, id: number) => {
    e.stopPropagation(); // prevent card toggle
    setHighlightedIssueId(id);
    setTimeout(() => setHighlightedIssueId(null), 3000); // highlight for 3 seconds
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#FAF9F8]">
      {/* Top Header */}
      <div className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between z-10 shrink-0">
         <div>
            <h1 className="text-xl font-bold text-slate-800">Demo Blueprint Project</h1>
            <p className="text-xs text-slate-500 mt-1 font-medium tracking-wide">Analysis Workspace</p>
         </div>
         <div className="flex items-center gap-3">
             {/* Action buttons removed as requested */}
         </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Drawer (Documents List) */}
        <aside className="w-72 bg-white border-r border-slate-200 flex flex-col overflow-y-auto shrink-0 p-4">
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-lg p-6 bg-slate-50 cursor-pointer hover:bg-slate-100 transition-colors group mb-6 relative">
              <span className="text-2xl mb-2 text-slate-400 group-hover:text-slate-600 transition-colors">📄</span>
              <span className="text-sm font-medium text-slate-600 text-center">{isUploading ? "Uploading..." : "Click or drag drawing PDF"}</span>
              <input type="file" className="hidden" accept="application/pdf" onChange={handleUpload} disabled={isUploading} />
            </label>

            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Project Files</h3>
            <div className="space-y-2">
              {documents.length === 0 && (
                <div className="text-center p-4 border border-slate-100 rounded text-sm text-slate-500 bg-slate-50">No drawings uploaded.</div>
              )}
              {documents.map((doc: any) => (
                <button
                  key={doc.id}
                  onClick={() => setSelectedDoc(doc)}
                  className={`w-full text-left p-3 rounded-lg border transition-all duration-200 shadow-sm ${selectedDoc?.id === doc.id ? 'bg-slate-50 border-slate-400 ring-1 ring-slate-200' : 'bg-white border-slate-200 hover:border-slate-300'}`}
                >
                  <p className="font-semibold text-slate-700 truncate text-sm mb-1">{doc.filename}</p>
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] text-slate-400 font-medium uppercase">{new Date(doc.uploadedAt).toLocaleDateString()}</p>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded text-white shadow-sm ${
                      doc.status === 'COMPLETED' ? 'bg-green-500' :
                      doc.status === 'PROCESSING' ? 'bg-amber-500 animate-pulse' :
                      doc.status === 'FAILED' ? 'bg-red-500' :
                      'bg-slate-400'
                    }`}>
                      {doc.status}
                    </span>
                  </div>
                </button>
              ))}
            </div>
        </aside>

        {/* Main Viewing Area with Resizable Panels */}
        <div className="flex-1 p-6 overflow-hidden flex relative" style={{ gap: '0.5rem' }}>
          {!selectedDoc ? (
             <div className="flex-1 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl bg-white">
               <div className="text-4xl mb-4 grayscale opacity-50">🏗️</div>
               <h2 className="text-xl font-semibold text-slate-600 mb-2">Select a Drawing</h2>
               <p className="text-sm">Choose a drawing from the left panel to view analysis results.</p>
             </div>
          ) : (
            <>
              {/* Resizable PDF Viewer */}
              <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 relative overflow-hidden flex items-center justify-center min-w-[300px]">
                 {pdfUrl ? (
                   <iframe 
                      src={pdfUrl} 
                      className="w-full h-full border-none z-0 pointer-events-auto"
                      title="PDF Preview"
                   />
                 ) : (
                   <div className="animate-pulse flex flex-col items-center">
                      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                      <p className="text-slate-500 font-medium">Loading document...</p>
                   </div>
                 )}
                 
                 {/* Map Issues to Bounding Boxes (Overlayed roughly) */}
                 {issues.map((issue: any) => (
                   <div 
                     key={issue.id}
                     className={`absolute flex items-center justify-center z-10 pointer-events-none transition-all duration-500 ${highlightedIssueId === issue.id ? 'ring-8 ring-yellow-400 scale-110 z-50' : ''}`}
                     style={{ left: `${issue.xCoordinate}px`, top: `${issue.yCoordinate}px` }}
                   >
                      <div className={`w-6 h-6 -mt-6 -ml-3 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg relative pointer-events-auto cursor-help ${highlightedIssueId === issue.id ? 'bg-yellow-500' : 'bg-red-500'}`}>
                         !
                         {/* Tooltip */}
                         <div className="absolute top-8 w-48 bg-slate-900 text-white text-xs rounded p-2 opacity-0 hover:opacity-100 transition-opacity pointer-events-auto shadow-xl z-50 text-center">
                             <p className="font-bold mb-1">{issue.type}</p>
                             <p className="text-slate-300 mb-1">Severity: {issue.severity}</p>
                             <button onClick={(e) => viewInDrawing(e, issue.id)} className="text-blue-300 underline mt-1">Focus</button>
                         </div>
                      </div>
                      {/* Bounding Box outline */}
                      <div className={`absolute transition-opacity duration-300 pointer-events-none outline outline-2 ${highlightedIssueId === issue.id ? 'opacity-100 outline-yellow-400 bg-yellow-500/20' : 'opacity-0 outline-red-500 bg-red-500/0'}`} style={{width: issue.widthObj || 100, height: issue.heightObj || 100, left: 0, top: 0}}></div>
                   </div>
                 ))}
              </div>

              {/* Drag Handle */}
              <div 
                 className="w-4 cursor-col-resize hover:bg-blue-100 rounded transition-colors active:bg-blue-200 z-50 flex items-center justify-center group shrink-0"
                 onMouseDown={handleMouseDown}
              >
                 <div className="w-1 h-12 bg-slate-300 rounded-full group-hover:bg-blue-400 transition-colors"></div>
              </div>

              {/* Resizable Issues Sidebar */}
              <div style={{ width: sidebarWidth }} className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden shrink-0 min-w-[250px]">
                 <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
                    <h3 className="font-semibold text-slate-800 text-sm">Detected Issues</h3>
                    <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded text-xs font-bold">{issues.length}</span>
                 </div>
                 
                 <div className="overflow-y-auto flex-1 p-3 space-y-3 custom-scrollbar">
                   {issues.length === 0 && (
                       <div className="text-center mt-10 text-slate-400 text-sm">No issues detected or analysis pending.</div>
                   )}
                   {issues.map((issue: any) => (
                     <div 
                       key={issue.id} 
                       onClick={() => toggleIssue(issue.id)}
                       className={`border rounded-lg transition-all cursor-pointer ${expandedIssueId === issue.id ? 'border-red-400 bg-red-50 shadow-md' : 'border-slate-200 hover:border-red-300 hover:bg-slate-50'}`}
                     >
                       <div className="p-3">
                         <div className="flex items-start justify-between mb-2">
                           <h4 className={`font-semibold text-xs leading-snug pr-2 ${expandedIssueId === issue.id ? 'text-red-700' : 'text-slate-800'}`}>{issue.type}</h4>
                           <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase shrink-0 ${expandedIssueId === issue.id ? 'bg-red-200 text-red-800' : 'bg-red-100 text-red-700'}`}>
                             SEV {issue.severity}
                           </span>
                         </div>
                         <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                            <p className="text-[10px] text-slate-500">Page {issue.pageNumber}</p>
                            <button 
                               onClick={(e) => viewInDrawing(e, issue.id)}
                               className="text-[10px] font-semibold text-blue-600 hover:underline px-2 py-1 hover:bg-blue-50 rounded"
                            >
                               View in Drawing →
                            </button>
                         </div>
                       </div>
                       
                       {/* Expanded Details Section */}
                       {expandedIssueId === issue.id && (
                         <div className="p-3 border-t border-red-100 bg-white rounded-b-lg">
                            <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                              {issue.description || "This issue was flagged by the NeevAI analysis engine. Requires further review by the engineering team to ensure local compliance."}
                            </p>
                            <div className="grid grid-cols-2 gap-2 text-[10px]">
                               <div className="bg-slate-50 p-2 rounded border border-slate-100">
                                  <span className="text-slate-400 block mb-0.5">X Coord</span>
                                  <span className="font-mono text-slate-700 font-medium">{Math.round(issue.xCoordinate)}px</span>
                               </div>
                               <div className="bg-slate-50 p-2 rounded border border-slate-100">
                                  <span className="text-slate-400 block mb-0.5">Y Coord</span>
                                  <span className="font-mono text-slate-700 font-medium">{Math.round(issue.yCoordinate)}px</span>
                               </div>
                            </div>
                            <button 
                               onClick={(e) => { e.stopPropagation(); alert("Marking as resolved in database..."); }}
                               className="w-full mt-3 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold py-1.5 rounded transition shadow-sm"
                            >
                               Mark as Resolved
                            </button>
                         </div>
                       )}
                     </div>
                   ))}
                 </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
