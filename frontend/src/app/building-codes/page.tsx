import React from "react";

export default function BuildingCodes() {
  const codes = [
    {
      id: "NBC-2016",
      title: "National Building Code of India 2016",
      category: "Comprehensive",
      description: "Flagship document containing administrative regulations, development control rules, general building requirements, fire safety, and structural design standards.",
      highlights: ["Part 3: Development Control Rules", "Part 4: Fire and Life Safety", "Part 6: Structural Design"]
    },
    {
      id: "IS 456:2000",
      title: "Plain and Reinforced Concrete",
      category: "Structural",
      description: "Code of practice for general structural use of plain and reinforced concrete. Critical for detecting missing rebar detailing or inadequate cover.",
      highlights: ["Minimum grade of concrete", "Cover to reinforcement", "Mix design requirements"]
    },
    {
      id: "IS 800:2007",
      title: "General Construction in Steel",
      category: "Structural",
      description: "Code of practice for general construction in steel, applying to structural steelwork in buildings.",
      highlights: ["Limit state design", "Connections (Bolted/Welded)", "Tension/Compression members"]
    },
    {
      id: "IS 875 (Parts 1-5)",
      title: "Design Loads (Other than Earthquake)",
      category: "Structural",
      description: "Specifies dead loads, imposed (live) loads, wind loads, snow loads, and special load combinations for buildings.",
      highlights: ["Part 1: Dead Loads", "Part 2: Live Loads", "Part 3: Wind Loads"]
    },
    {
      id: "IS 1893 (Part 1)",
      title: "Earthquake Resistant Design of Structures",
      category: "Seismic",
      description: "Criteria for designing earthquake-resistant structures, defining seismic zones in India and calculating design seismic base shear.",
      highlights: ["Seismic Zoning (Zones II to V)", "Design Spectra", "Base Shear Calculation"]
    },
    {
      id: "IS 13920",
      title: "Ductile Detailing of RC Structures",
      category: "Seismic",
      description: "Code of practice for ductile detailing of reinforced concrete structures subjected to seismic forces. Highly relevant for beam-column joint checks.",
      highlights: ["Stirrup spacing", "Lap splices", "Strong column-weak beam design"]
    },
    {
      id: "IS 1642:1989",
      title: "Fire Safety of Buildings",
      category: "Safety",
      description: "Details structural requirements for fire safety, specifying the fire resistance ratings of various construction materials.",
      highlights: ["Fire Resistance Ratings", "Egress Requirements", "Compartmentation"]
    },
    {
      id: "IS 2386",
      title: "Tests for Aggregates for Concrete",
      category: "Materials",
      description: "Methods of test for aggregates for concrete, ensuring material quality before casting.",
      highlights: ["Particle Size Analysis", "Impact Value", "Crushing Value"]
    }
  ];

  return (
    <div className="flex-1 overflow-y-auto p-10 bg-[#FAF9F8]">
      <div className="max-w-5xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl font-semibold text-slate-800 tracking-tight">Building Codes & Standards</h1>
          <p className="text-slate-500 mt-2 font-medium">Indian Standard (IS) Codes utilized by NeevAI for automated plan analysis and compliance checking.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {codes.map(code => (
            <div key={code.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
               <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-lg text-slate-800">{code.id}</h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-500 px-2 py-1 rounded">
                    {code.category}
                  </span>
               </div>
               <h4 className="text-sm font-semibold text-slate-700 mb-2">{code.title}</h4>
               <p className="text-sm text-slate-500 mb-4 h-16 line-clamp-3">{code.description}</p>
               <div className="border-t border-slate-100 pt-3">
                 <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Key Checks</p>
                 <ul className="text-xs text-slate-600 space-y-1">
                   {code.highlights.map((highlight, idx) => (
                     <li key={idx} className="flex items-center gap-2">
                       <span className="text-green-500">✓</span> {highlight}
                     </li>
                   ))}
                 </ul>
               </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
