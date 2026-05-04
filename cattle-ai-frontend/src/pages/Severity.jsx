import React, { useState } from "react";
import { 
  UploadCloud, 
  Activity, 
  Microscope, 
  AlertTriangle, 
  ListChecks, 
  Layers, 
  Target, 
  Image as ImageIcon,
  CheckCircle2,
  ShieldCheck,
  XCircle,
  Stethoscope
} from "lucide-react";

export default function Severity() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult(null); // Reset results when a new image is uploaded
  };

  const analyzeSeverity = async () => {
    if (!image) {
      alert("Please upload an image first.");
      return;
    }

    const formData = new FormData();
    formData.append("image", image);

    try {
      setLoading(true);

      const response = await fetch("http://127.0.0.1:5001/predict-severity", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error("Error:", error);
      alert("Server error. Please check backend.");
    } finally {
      setLoading(false);
    }
  };

  // ── Render helpers for different result states ──

  const renderInvalidImage = () => (
    <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="bg-white p-8 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-100/50 flex items-center justify-center text-red-500 border border-red-100 mx-auto mb-4">
          <XCircle size={32} />
        </div>
        <h3 className="text-xl font-black text-slate-800 mb-2">Invalid Image Detected</h3>
        <p className="text-slate-500 font-medium text-sm max-w-md mx-auto mb-5">
          {result.message || "The uploaded image was not recognized as a valid cattle image. Please upload a clear photo of a cow."}
        </p>
        <div className="inline-flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-xl text-sm font-bold border border-red-100">
          <Target size={14} />
          CNN Confidence: {result.disease_confidence}%
        </div>
      </div>
    </div>
  );

  const renderHealthyCow = () => (
    <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 space-y-5">
      <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-8 rounded-2xl text-white relative overflow-hidden shadow-lg">
        <div className="absolute -right-8 -top-8 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -left-6 -bottom-6 w-32 h-32 bg-white/5 rounded-full blur-xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-white/20 flex items-center justify-center border border-white/20 shrink-0 backdrop-blur-sm">
            <ShieldCheck size={40} />
          </div>
          <div className="text-center sm:text-left">
            <h3 className="text-2xl font-black tracking-tight mb-1">Healthy Cow Detected</h3>
            <p className="text-emerald-100 font-medium text-sm max-w-lg">
              The AI model has classified this image as a healthy cow. No signs of Lumpy Skin Disease or infection were detected.
            </p>
          </div>
        </div>

        <div className="relative z-10 mt-6 flex flex-wrap gap-3">
          <div className="bg-white/15 backdrop-blur-sm px-4 py-2 rounded-xl text-sm font-bold border border-white/10">
            🎯 CNN Confidence: {result.disease_confidence}%
          </div>
          <div className="bg-white/15 backdrop-blur-sm px-4 py-2 rounded-xl text-sm font-bold border border-white/10">
            🩺 Classification: {result.disease}
          </div>
        </div>
      </div>

      {/* Recommendations for healthy cow */}
      <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)]">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-emerald-100/50 flex items-center justify-center text-emerald-500 border border-emerald-100">
            <ListChecks size={18} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800">Recommended Actions</h3>
            <p className="text-xs text-slate-400 font-medium">Based on healthy assessment</p>
          </div>
        </div>
        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
          <ul className="space-y-3">
            {(result.recommendation || [
              "No treatment required",
              "Continue routine health monitoring",
              "Maintain regular vaccination schedule"
            ]).map((item, index) => (
              <li key={index} className="flex items-start gap-3">
                <CheckCircle2 size={16} className="text-emerald-500 mt-0.5 shrink-0" />
                <span className="text-sm font-semibold text-slate-700 leading-snug">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );

  const renderDiseasedSeverity = () => (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-8 duration-700">

      {/* Disease Detection Banner */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-4 rounded-2xl text-white flex items-center gap-4 shadow-lg">
        <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center border border-white/20 shrink-0 backdrop-blur-sm">
          <Stethoscope size={22} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-100">Disease Detected</p>
          <p className="text-lg font-black truncate capitalize">{result.disease}</p>
        </div>
        <div className="bg-white/15 backdrop-blur-sm px-3 py-1.5 rounded-lg text-sm font-bold border border-white/10 shrink-0">
          {result.disease_confidence}% conf
        </div>
      </div>

      {/* Top Row: Hero Score & Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Hero Severity Score Card */}
        <div className="lg:col-span-1 bg-gradient-to-br from-slate-800 to-slate-900 p-6 rounded-2xl text-white relative overflow-hidden shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex flex-col justify-center">
          <div className="absolute -right-6 -top-6 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center gap-2 mb-2 text-slate-400 font-semibold text-xs relative z-10 uppercase tracking-wider">
            <Activity size={14} className="text-indigo-400" />
            Overall Severity Score
          </div>
          
          <div className="relative z-10 flex items-baseline gap-1 mb-4">
            <div className="text-6xl font-black tracking-tighter text-white">{result.severity_score}</div>
            <div className="text-xl font-bold text-slate-500">/100</div>
          </div>

          <div className="relative z-10 w-full h-2.5 bg-slate-700 rounded-full overflow-hidden mb-3">
            <div 
              className={`h-full rounded-full transition-all duration-1000 ${result.severity_score > 70 ? 'bg-gradient-to-r from-orange-400 to-rose-500' : result.severity_score > 40 ? 'bg-gradient-to-r from-amber-400 to-orange-500' : 'bg-gradient-to-r from-emerald-400 to-teal-500'}`} 
              style={{ width: `${result.severity_score}%` }} 
            />
          </div>

          <div className="relative z-10 flex justify-between items-center text-xs font-bold uppercase tracking-wider">
            <span className="text-slate-400">Classification:</span>
            <span className={`px-2 py-0.5 rounded-md ${result.severity === 'High' ? 'bg-rose-500/20 text-rose-400' : result.severity === 'Moderate' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
              {result.severity}
            </span>
          </div>
        </div>

        {/* Recommendations Panel */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex flex-col">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-xl bg-emerald-100/50 flex items-center justify-center text-emerald-500 border border-emerald-100">
              <ListChecks size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">Recommended Actions</h3>
              <p className="text-xs text-slate-400 font-medium">Based on {result.risk} risk assessment</p>
            </div>
          </div>
          
          <div className="flex-1 bg-slate-50 rounded-xl p-5 border border-slate-100">
            <ul className="space-y-3">
              {result.recommendation.map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle2 size={16} className="text-emerald-500 mt-0.5 shrink-0" />
                  <span className="text-sm font-semibold text-slate-700 leading-snug">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Middle Row: Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
         <div className="bg-white p-5 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex items-center gap-4 border border-transparent hover:border-slate-100 transition-colors">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 bg-blue-100/50 text-blue-500 border-blue-100">
            <Target size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider truncate">AI Confidence</p>
            <p className="text-xl font-black text-slate-800 leading-tight">{result.confidence}<span className="text-sm font-bold text-slate-400 ml-0.5">%</span></p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex items-center gap-4 border border-transparent hover:border-slate-100 transition-colors">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 bg-orange-100/50 text-orange-500 border-orange-100">
            <Layers size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider truncate">Lesion Area</p>
            <p className="text-xl font-black text-slate-800 leading-tight">{result.percentage}<span className="text-sm font-bold text-slate-400 ml-0.5">%</span></p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex items-center gap-4 border border-transparent hover:border-slate-100 transition-colors">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 bg-violet-100/50 text-violet-500 border-violet-100">
            <Activity size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider truncate">Lesion Pixels</p>
            <p className="text-xl font-black text-slate-800 leading-tight">{result.lesion_pixels}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex items-center gap-4 border border-transparent hover:border-slate-100 transition-colors">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 bg-rose-100/50 text-rose-500 border-rose-100">
            <AlertTriangle size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider truncate">Risk Level</p>
            <p className="text-lg font-black text-slate-800 leading-tight truncate">{result.risk}</p>
          </div>
        </div>
      </div>

      {/* Bottom Row: AI Visualizations */}
      <div className="bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] overflow-hidden border border-slate-100">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 border border-slate-200">
            <ImageIcon size={18} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800">Visual Diagnostics</h3>
            <p className="text-xs text-slate-400 font-medium">AI-generated mapping and bounds</p>
          </div>
        </div>
        
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Segmentation */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
               <h4 className="text-sm font-bold text-slate-700">Segmentation Map</h4>
               <span className="text-[10px] font-black uppercase tracking-wider bg-indigo-50 text-indigo-500 px-2 py-0.5 rounded-md">Mask</span>
            </div>
            <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
              <img src={`data:image/png;base64,${result.segmentation}`} alt="segmentation" className="w-full h-auto rounded-lg" />
            </div>
          </div>

          {/* Boundary */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
               <h4 className="text-sm font-bold text-slate-700">Boundary Detection</h4>
               <span className="text-[10px] font-black uppercase tracking-wider bg-rose-50 text-rose-500 px-2 py-0.5 rounded-md">Edge</span>
            </div>
            <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
              <img src={`data:image/png;base64,${result.boundary}`} alt="boundary" className="w-full h-auto rounded-lg" />
            </div>
          </div>

          {/* Heatmap */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
               <h4 className="text-sm font-bold text-slate-700">Thermal Heatmap</h4>
               <span className="text-[10px] font-black uppercase tracking-wider bg-orange-50 text-orange-500 px-2 py-0.5 rounded-md">Density</span>
            </div>
            <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
              <img src={`data:image/png;base64,${result.heatmap}`} alt="heatmap" className="w-full h-auto rounded-lg" />
            </div>
          </div>

        </div>
      </div>

    </div>
  );

  // ── Determine which result view to render ──
  const renderResult = () => {
    if (!result) return null;

    // Handle error responses
    if (result.error) {
      return (
        <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="bg-white p-8 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] text-center">
            <div className="w-16 h-16 rounded-2xl bg-red-100/50 flex items-center justify-center text-red-500 border border-red-100 mx-auto mb-4">
              <AlertTriangle size={32} />
            </div>
            <h3 className="text-xl font-black text-slate-800 mb-2">Error</h3>
            <p className="text-slate-500 font-medium text-sm">{result.error}</p>
          </div>
        </div>
      );
    }

    // Route based on status field from backend
    switch (result.status) {
      case "invalid_image":
        return renderInvalidImage();
      case "healthy":
        return renderHealthyCow();
      case "diseased":
        return renderDiseasedSeverity();
      default:
        // Fallback: if no status field, render severity (backward compat)
        return renderDiseasedSeverity();
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-5 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] gap-3">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-100/50 flex items-center justify-center text-indigo-500 border border-indigo-100 shrink-0">
            <Microscope size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Severity Analysis</h2>
            <p className="text-slate-500 font-medium text-sm">CNN classification &amp; deep lesion scanning</p>
          </div>
        </div>
      </div>

      {/* 2. Upload & Processing Area */}
      <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex flex-col items-center">
        
        <div className="w-full max-w-2xl">
          <label className={`relative flex flex-col items-center justify-center border-2 border-dashed rounded-2xl cursor-pointer transition-all overflow-hidden bg-slate-50 ${preview ? 'border-transparent h-auto p-2' : 'border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/50 h-64'}`}>
            <input type="file" accept="image/*" hidden onChange={handleUpload} />
            
            {preview ? (
              <img src={preview} alt="preview" className="w-full max-h-[400px] object-contain rounded-xl shadow-sm" />
            ) : (
              <div className="flex flex-col items-center gap-3 text-slate-400">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-400 border border-slate-100">
                  <UploadCloud size={24} />
                </div>
                <div className="text-center">
                  <span className="block font-bold text-slate-600">Click to Upload Image</span>
                  <span className="text-xs font-medium mt-1">Supports JPG, PNG</span>
                </div>
              </div>
            )}
          </label>

          {preview && (
            <button 
              onClick={analyzeSeverity} 
              disabled={loading}
              className="mt-6 w-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-3.5 px-4 rounded-xl transition-all shadow-lg shadow-indigo-500/25 active:scale-[0.98] disabled:opacity-70 disabled:active:scale-100 flex justify-center items-center gap-2 text-base"
            >
              {loading ? (
                <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Analyzing with CNN...</>
              ) : (
                <><Target size={18} /> Analyze Severity</>
              )}
            </button>
          )}
        </div>
      </div>

      {/* 3. Results Section — dynamically routed */}
      {renderResult()}
    </div>
  );
}