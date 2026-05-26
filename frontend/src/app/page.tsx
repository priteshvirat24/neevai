"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";

export default function DashboardOverview() {
  const [userName, setUserName] = useState("User");
  const [stats, setStats] = useState({
    analyses: 0,
    projects: 0,
    issues: 0,
    pages: 0
  });
  const [projects, setProjects] = useState<any[]>([]);

  useEffect(() => {
    const savedName = localStorage.getItem("neevai_user_name");
    if (savedName) setUserName(savedName.split(" ")[0]); // Get first name
  }, []);

  // Listen to storage changes to update name in real-time if edited in sidebar
  useEffect(() => {
    const handleStorage = () => {
       const savedName = localStorage.getItem("neevai_user_name");
       if (savedName) setUserName(savedName.split(" ")[0]);
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // Fetch dynamic stats from backend
  useEffect(() => {
    fetch("http://localhost:8080/api/projects")
      .then(res => res.ok ? res.json() : [])
      .then(async (data: any[]) => {
        const projectList = Array.isArray(data) ? data : [];
        setProjects(projectList);
        
        let totalDocs = 0;
        let totalIssues = 0;
        
        for (const proj of projectList) {
           try {
             const docsRes = await fetch(`http://localhost:8080/api/documents/project/${proj.id}`);
             const docs = await (docsRes.ok ? docsRes.json() : []);
             const docsArray = Array.isArray(docs) ? docs : [];
             totalDocs += docsArray.length;
             
             for (const doc of docsArray) {
                try {
                  const issuesRes = await fetch(`http://localhost:8080/api/issues/document/${doc.id}`);
                  const issues = await (issuesRes.ok ? issuesRes.json() : []);
                  totalIssues += Array.isArray(issues) ? issues.length : 0;
                } catch(e) {}
             }
           } catch(e) {}
        }
        
        setStats({
          analyses: totalDocs,
          projects: projectList.length,
          issues: totalIssues,
          pages: totalDocs // Simple assumption for now
        });
      })
      .catch(console.error);
  }, []);

  return (
    <div className="flex-1 overflow-y-auto p-10 bg-[#FAF9F8]">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="flex justify-between items-end mb-10">
          <div>
            <h1 className="text-3xl font-semibold text-slate-800 tracking-tight">Welcome back{userName && userName !== "User" ? `, ${userName}` : ""}</h1>
            <p className="text-slate-500 mt-2 font-medium">Here's an overview of your construction analyses</p>
          </div>
          <Link href="/analysis/new" className="bg-[#424242] hover:bg-[#2A2A2A] text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm flex items-center gap-2">
            <span>+</span> New Analysis
          </Link>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-4 gap-6 mb-12">
           <StatCard icon="📄" value={stats.analyses.toString()} label="Total Analyses" />
           <StatCard icon="📁" value={stats.projects.toString()} label="Projects" />
           <StatCard icon="📊" value={stats.issues.toString()} label="Issues Found" />
           <StatCard icon="🔗" value={stats.pages.toString()} label="Pages Analyzed" />
        </div>

        {/* My Projects */}
        <div className="mb-10">
          <div className="flex justify-between items-center mb-4 px-2">
             <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <span className="text-sm">⌄</span> My Projects
             </h2>
             <Link href="/analysis/new" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
                New Analysis +
             </Link>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
             {projects.length === 0 ? (
                <div className="p-8 text-center text-slate-400">
                   No projects created yet. Start a new analysis.
                </div>
             ) : (
                projects.map(proj => (
                   <Link key={proj.id} href="/analysis/new" className="flex items-center justify-between p-5 border-b border-slate-100 hover:bg-slate-50 transition-colors group">
                      <div className="flex items-center gap-4">
                         <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-xl grayscale group-hover:grayscale-0 transition-all">📄</div>
                         <span className="font-medium text-slate-700">{proj.name || "Unnamed Project"}</span>
                      </div>
                      <div className="flex items-center gap-4 text-slate-400 text-sm">
                         <span>›</span>
                      </div>
                   </Link>
                ))
             )}
             
             <Link href="/analysis/new" className="w-full flex items-center gap-4 p-5 hover:bg-slate-50 transition-colors text-left group border-t border-slate-100">
                <div className="w-10 h-10 border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center text-slate-400 group-hover:border-slate-400 group-hover:text-slate-600 transition-all">+</div>
                <span className="font-medium text-slate-500 group-hover:text-slate-700">New Project</span>
             </Link>
             <div className="bg-slate-50 px-5 py-3 text-xs text-slate-400 font-medium">
                {stats.projects} projects · {stats.analyses} analyses
             </div>
          </div>
        </div>

        {/* Shared with Me */}
        <div>
          <div className="flex justify-between items-center mb-4 px-2">
             <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <span className="text-sm">⌄</span> Shared with Me
             </h2>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 text-center text-slate-400">
             No shared projects yet.
          </div>
        </div>

      </div>
    </div>
  );
}

function StatCard({ icon, value, label }: { icon: string, value: string, label: string }) {
  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-36">
       <div className="w-8 h-8 rounded bg-slate-50 flex items-center justify-center text-slate-500 text-lg border border-slate-100">{icon}</div>
       <div>
         <div className="text-2xl font-bold text-slate-800">{value}</div>
         <div className="text-sm text-slate-400 font-medium">{label}</div>
       </div>
    </div>
  );
}
