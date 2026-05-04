
// import React, { useState, useEffect, useRef } from "react";
// import { useNavigate } from "react-router-dom";
// import Webcam from "react-webcam";
// import jsPDF from "jspdf";
// import html2canvas from "html2canvas";
// import toast, { Toaster } from "react-hot-toast";
// import {
//   UploadCloud,
//   Camera,
//   Thermometer,
//   Droplets,
//   ShieldAlert,
//   Activity,
//   Download,
//   RefreshCw,
//   Settings2,
//   CalendarDays,
//   ArrowLeft,
//   Calendar
// } from "lucide-react";

// import {
//   Chart as ChartJS,
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   Tooltip,
//   Legend,
//   Filler
// } from "chart.js";
// import { Line } from "react-chartjs-2";

// ChartJS.register(
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   Tooltip,
//   Legend,
//   Filler
// );

// function AdvancedDiagnosis() {
//   const webcamRef = useRef(null);
//   const reportRef = useRef(null);
//   const navigate = useNavigate();

//   // States
//   const [preview, setPreview] = useState(null);
//   const [file, setFile] = useState(null);
//   const [showCamera, setShowCamera] = useState(false);
//   const [diagnosisText, setDiagnosisText] = useState("No image analyzed yet");
//   const [isLoading, setIsLoading] = useState(false);

//   // Environmental States
//   const [iotData, setIotData] = useState({ temperature: null, humidity: null, device_id: null });
//   const [temperature, setTemperature] = useState("");
//   const [humidity, setHumidity] = useState("");
//   const [historyData, setHistoryData] = useState([]);

//   // Thresholds & Filters
//   const [tempThreshold, setTempThreshold] = useState(40);
//   const [humidityThreshold, setHumidityThreshold] = useState(70);
//   const [startDate, setStartDate] = useState("");
//   const [endDate, setEndDate] = useState("");

//   // ---------- 1. Fetch Live IoT Data ----------
//   useEffect(() => {
//     const fetchIoT = async () => {
//       try {
//         const res = await fetch("http://127.0.0.1:5001/iot-data");
//         const data = await res.json();
//         if (!data.error) {
//           setIotData({
//             temperature: data.temperature,
//             humidity: data.humidity,
//             device_id: data.device_id || "ESP32-01"
//           });
//         }
//       } catch (err) {
//         // Silently handle to avoid console spam
//       }
//     };
//     fetchIoT();
//     const interval = setInterval(fetchIoT, 3000);
//     return () => clearInterval(interval);
//   }, []);

//   // ---------- Live Alerts ----------
//   useEffect(() => {
//     if (iotData.temperature !== null && iotData.temperature > tempThreshold) {
//       toast.error(`⚠ LIVE ALERT: Temp exceeds ${tempThreshold}°C`, {
//         id: "temp-alert", duration: 3000, style: { background: '#334155', color: '#f87171' }
//       });
//     }
//     if (iotData.humidity !== null && iotData.humidity > humidityThreshold) {
//       toast.error(`⚠ LIVE ALERT: Humidity exceeds ${humidityThreshold}%`, {
//         id: "hum-alert", duration: 3000, style: { background: '#334155', color: '#60a5fa' }
//       });
//     }
//   }, [iotData.temperature, iotData.humidity, tempThreshold, humidityThreshold]);

//   // ---------- Fetch History ----------
//   useEffect(() => {
//     const fetchHistory = async () => {
//       try {
//         const res = await fetch("http://127.0.0.1:5001/historical-data");
//         const data = await res.json();
//         if (Array.isArray(data)) {
//           setHistoryData(data.slice(-20));
//         }
//       } catch (err) {}
//     };
//     fetchHistory();
//   }, []);

//   // ---------- Image Handling ----------
//   const previewImage = (e) => {
//     const selectedFile = e.target.files[0];
//     if (!selectedFile) return;
//     setFile(selectedFile);
//     setPreview(URL.createObjectURL(selectedFile));
//     setShowCamera(false);
//   };

//   const capture = () => {
//     const imageSrc = webcamRef.current.getScreenshot();
//     setPreview(imageSrc);
//     fetch(imageSrc)
//       .then(res => res.blob())
//       .then(blob => {
//         const file = new File([blob], "capture.jpg", { type: "image/jpeg" });
//         setFile(file);
//       });
//   };

//   // ---------- Run AI Diagnosis ----------
//   const runDiagnosis = async () => {
//     if (!file) {
//       toast.error("Upload or capture an image first", { style: { background: '#334155', color: '#fff' }});
//       return;
//     }
//     setIsLoading(true);
//     setDiagnosisText("Analyzing image...");
//     const formData = new FormData();
//     formData.append("file", file);

//     try {
//       const res = await fetch("http://127.0.0.1:5001/predict", { method: "POST", body: formData });
//       const data = await res.json();
      
//       let resultText = data.prediction 
//         ? `Prediction: ${data.prediction} (${data.confidence}% confidence)`
//         : "No disease detected";

//       let warnings = [];
//       if (temperature && temperature > tempThreshold) warnings.push(`⚠ Env Temp (${temperature}°C) exceeds safe threshold`);
//       if (humidity && humidity > humidityThreshold) warnings.push(`⚠ Env Humidity (${humidity}%) exceeds safe threshold`);
      
//       if (warnings.length > 0) resultText += "\n\n" + warnings.join("\n");
//       setDiagnosisText(resultText);
//     } catch {
//       setDiagnosisText("Server error or Model offline.");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const syncSensors = () => {
//     if (iotData.temperature !== null) setTemperature(iotData.temperature);
//     if (iotData.humidity !== null) setHumidity(iotData.humidity);
//     toast.success("Synced with live sensors", { style: { background: '#334155', color: '#34d399' }});
//   };

//   // ---------- Generate PDF Report ----------
//   const downloadPDF = async () => {
//     const element = reportRef.current;
//     if (!element) return;
    
//     const wasCameraOpen = showCamera;
//     if (wasCameraOpen) setShowCamera(false);

//     toast.loading("Generating PDF...", { id: "pdf", style: { background: '#334155', color: '#fff' } });
//     const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: '#0f172a' });
//     const data = canvas.toDataURL("image/png");
//     const pdf = new jsPDF("p", "mm", "a4");
    
//     const pdfWidth = pdf.internal.pageSize.getWidth();
//     const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
//     pdf.addImage(data, "PNG", 0, 0, pdfWidth, pdfHeight);
//     pdf.save("advanced_diagnosis_report.pdf");
//     toast.success("Report Downloaded!", { id: "pdf", style: { background: '#334155', color: '#34d399' } });

//     if (wasCameraOpen) setShowCamera(true);
//   };

//   // ---------- Data Filtering ----------
//   const filteredHistory = historyData.filter(item => {
//     if (!startDate && !endDate) return true;
//     const date = new Date(item.Timestamp || item.Date);
//     if (startDate && date < new Date(startDate)) return false;
//     if (endDate && date > new Date(endDate)) return false;
//     return true;
//   });

//   const chartLabels = filteredHistory.map(i => i.Timestamp || "");

//   const chartOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: { legend: { labels: { color: '#94a3b8' } } },
//     scales: {
//       y: { grid: { color: '#334155' }, ticks: { color: '#94a3b8' } },
//       x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
//     }
//   };

//   const tempChart = {
//     labels: chartLabels,
//     datasets: [
//       { label: "Temperature °C", data: filteredHistory.map(i => i.Temperature), borderColor: "#10b981", backgroundColor: "rgba(16,185,129,0.1)", tension: 0.4, fill: true },
//       { label: "Temp Threshold", data: filteredHistory.map(() => tempThreshold), borderColor: "#ef4444", borderDash: [5, 5], pointRadius: 0 }
//     ]
//   };

//   const humChart = {
//     labels: chartLabels,
//     datasets: [
//       { label: "Humidity %", data: filteredHistory.map(i => i.Humidity), borderColor: "#3b82f6", backgroundColor: "rgba(59,130,246,0.1)", tension: 0.4, fill: true },
//       { label: "Humidity Threshold", data: filteredHistory.map(() => humidityThreshold), borderColor: "#ef4444", borderDash: [5, 5], pointRadius: 0 }
//     ]
//   };

//   return (
//     <div className="min-h-screen bg-slate-950 p-6 md:p-10 text-slate-200">
//       <Toaster position="top-right" />

//       {/* PDF REPORT WRAPPER */}
//       <div 
//         ref={reportRef} 
//         className="animate-in fade-in duration-500 bg-slate-900 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-800 to-slate-900 p-8 rounded-3xl text-slate-200 border border-slate-800 shadow-2xl space-y-8 max-w-7xl mx-auto"
//       >
        
//         {/* HEADER */}
//         <header className="flex items-center gap-4 border-b border-slate-800 pb-6">
//           <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400 border border-emerald-500/30 shadow-inner">
//             <ShieldAlert size={24} />
//           </div>
//           <div>
//             <h1 className="text-2xl font-bold text-white tracking-tight">Advanced Diagnostics Center</h1>
//             <p className="text-slate-400 text-sm mt-1">IoT Monitored Disease Prediction System</p>
//           </div>
//         </header>

//         {/* 1. LIVE SENSORS */}
//         <div className="grid grid-cols-2 gap-4">
//           <div className="bg-slate-800 shadow-lg border border-slate-700 p-5 rounded-2xl flex flex-col justify-center items-center text-center relative overflow-hidden">
//             <div className={`absolute top-0 w-full h-1 ${iotData.temperature > tempThreshold ? 'bg-red-500 animate-pulse' : 'bg-transparent'}`}></div>
//             <div className="flex items-center gap-2 mb-2">
//                <Thermometer className="text-red-400 w-5 h-5" />
//                <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Live Temp</span>
//             </div>
//             <div className={`text-3xl font-bold ${iotData.temperature > tempThreshold ? 'text-red-400' : 'text-white'}`}>{iotData.temperature ?? "--"}°C</div>
//           </div>
//           <div className="bg-slate-800 shadow-lg border border-slate-700 p-5 rounded-2xl flex flex-col justify-center items-center text-center relative overflow-hidden">
//             <div className={`absolute top-0 w-full h-1 ${iotData.humidity > humidityThreshold ? 'bg-blue-500 animate-pulse' : 'bg-transparent'}`}></div>
//             <div className="flex items-center gap-2 mb-2">
//                <Droplets className="text-blue-400 w-5 h-5" />
//                <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Live Humidity</span>
//             </div>
//             <div className={`text-3xl font-bold ${iotData.humidity > humidityThreshold ? 'text-blue-400' : 'text-white'}`}>{iotData.humidity ?? "--"}%</div>
//           </div>
//         </div>

//         {/* INPUT GRID (Media, Alerts, Context) */}
//         <div className="grid lg:grid-cols-2 gap-6">
          
//           {/* 2. MEDIA SOURCE */}
//           <div className="bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-700 flex flex-col gap-6">
//             <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
//               <Camera size={16} /> Media Source
//             </h3>
            
//             <div className="flex flex-wrap gap-4">
//               <label className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 transition px-5 py-3 rounded-xl cursor-pointer border border-slate-700 shadow-inner flex-1 justify-center text-sm font-medium">
//                 <UploadCloud size={18} className="text-emerald-400" />
//                 <span>Upload File</span>
//                 <input type="file" hidden accept="image/*" onChange={previewImage} />
//               </label>
//               <button onClick={() => setShowCamera(!showCamera)} className={`flex items-center gap-2 px-5 py-3 rounded-xl transition shadow-inner border flex-1 justify-center text-sm font-medium ${showCamera ? 'bg-blue-900/40 border-blue-500 text-blue-400' : 'bg-slate-900 hover:bg-slate-800 border-slate-700'}`}>
//                 <Camera size={18} className={showCamera ? "text-blue-400" : "text-slate-400"} />
//                 <span>{showCamera ? "Close Camera" : "Use Webcam"}</span>
//               </button>
//             </div>

//             {showCamera && (
//               <div className="rounded-xl overflow-hidden border-2 border-slate-600 bg-black relative shadow-inner">
//                 <Webcam ref={webcamRef} screenshotFormat="image/jpeg" className="w-full" />
//                 <button onClick={capture} className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-full shadow-lg font-medium transition-colors">
//                   Capture Photo
//                 </button>
//               </div>
//             )}

//             {preview && !showCamera && (
//               <div className="rounded-xl overflow-hidden border-2 border-dashed border-slate-600 bg-slate-900/50 flex justify-center h-52 shadow-inner">
//                 <img src={preview} alt="preview" className="h-full object-contain" />
//               </div>
//             )}
            
//             {!preview && !showCamera && (
//                <div className="rounded-xl border-2 border-dashed border-slate-600 bg-slate-900/30 flex flex-col items-center justify-center h-52 text-slate-500 shadow-inner">
//                   <UploadCloud size={32} className="mb-2 opacity-50" />
//                   <p className="text-sm font-medium">No Image Selected</p>
//                </div>
//             )}
//           </div>

//           <div className="flex flex-col gap-6">
//             {/* 3. ALERT THRESHOLDS */}
//             <div className="bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-700">
//               <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2 mb-4">
//                 <ShieldAlert size={16} /> Alert Limits
//               </h3>
//               <div className="grid grid-cols-2 gap-4">
//                 <div className="bg-slate-900 p-4 rounded-xl border border-slate-700 shadow-inner">
//                   <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">Max Temp (°C)</label>
//                   <input type="number" value={tempThreshold} onChange={(e) => setTempThreshold(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded-lg py-2 px-3 text-red-400 font-mono focus:border-red-500 outline-none transition-colors" />
//                 </div>
//                 <div className="bg-slate-900 p-4 rounded-xl border border-slate-700 shadow-inner">
//                   <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">Max Hum (%)</label>
//                   <input type="number" value={humidityThreshold} onChange={(e) => setHumidityThreshold(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded-lg py-2 px-3 text-blue-400 font-mono focus:border-blue-500 outline-none transition-colors" />
//                 </div>
//               </div>
//             </div>

//             {/* 4. ENVIRONMENTAL CONTEXT */}
//             <div className="bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-700 flex-1">
//               <div className="flex justify-between items-center mb-4">
//                 <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
//                   <Settings2 size={16} /> Context Inputs
//                 </h3>
//                 <button onClick={syncSensors} className="flex items-center gap-2 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium rounded-lg transition-colors border border-slate-600">
//                   <RefreshCw size={14} /> Sync Sensors
//                 </button>
//               </div>
//               <div className="flex gap-4">
//                 <div className="relative flex-1">
//                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500"><Thermometer size={18} /></div>
//                   <input type="number" placeholder="Temp (°C)" value={temperature} onChange={(e) => setTemperature(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-700 rounded-xl focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors text-sm text-white shadow-inner" />
//                 </div>
//                 <div className="relative flex-1">
//                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500"><Droplets size={18} /></div>
//                   <input type="number" placeholder="Humidity (%)" value={humidity} onChange={(e) => setHumidity(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-700 rounded-xl focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors text-sm text-white shadow-inner" />
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* 5. DIAGNOSIS ENGINE */}
//         <div className="bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-700 flex flex-col gap-4">
//           <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
//             <Activity size={16} /> Diagnosis Engine
//           </h3>
//           <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 border-l-4 border-l-emerald-500 shadow-inner text-white font-medium whitespace-pre-wrap min-h-[80px] flex items-center">
//             {diagnosisText}
//           </div>
//           <button
//             onClick={runDiagnosis}
//             disabled={!file || isLoading}
//             className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-white font-medium py-3.5 rounded-xl shadow-lg shadow-emerald-900/50 flex justify-center items-center gap-2"
//           >
//             {isLoading ? <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Processing...</> : "Run Full AI Analysis"}
//           </button>
//         </div>

//         {/* 6. CHARTS & FILTERS */}
//         <div className="pt-6 border-t border-slate-800">
//           <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
//             <h2 className="text-lg font-bold text-white flex items-center gap-2">
//               <Activity className="text-emerald-500" size={24} /> Historical Analytics
//             </h2>
            
//             <div className="flex items-center gap-2 bg-slate-800 p-1.5 rounded-xl border border-slate-700 shadow-inner">
//               <div className="flex items-center gap-2 px-2">
//                 <CalendarDays size={14} className="text-slate-500" />
//                 <input type="datetime-local" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="bg-transparent text-xs text-slate-300 outline-none [color-scheme:dark]" />
//               </div>
//               <span className="text-slate-600">|</span>
//               <div className="flex items-center gap-2 px-2">
//                 <input type="datetime-local" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="bg-transparent text-xs text-slate-300 outline-none [color-scheme:dark]" />
//               </div>
//             </div>
//           </div>

//           <div className="grid lg:grid-cols-2 gap-6 mb-6">
//             <div className="bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-700 flex flex-col">
//               <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Temperature Trend</h4>
//               <div className="flex-1 min-h-[250px] relative">
//                 <Line data={tempChart} options={chartOptions} />
//               </div>
//             </div>
//             <div className="bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-700 flex flex-col">
//               <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Humidity Trend</h4>
//               <div className="flex-1 min-h-[250px] relative">
//                 <Line data={humChart} options={chartOptions} />
//               </div>
//             </div>
//           </div>
          
//           {/* 7. DATA LOGS */}
//           <div className="bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-700 flex flex-col">
//             <div className="flex justify-between items-center mb-4">
//               <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
//                 <Calendar size={16} /> Data Logs (Filtered)
//               </h3>
//             </div>
//             <div className="overflow-y-auto max-h-[250px] pr-2 rounded-lg border border-slate-700 shadow-inner bg-slate-900/50">
//               <table className="w-full text-left text-sm whitespace-nowrap">
//                 <thead className="sticky top-0 bg-slate-900 text-slate-400 border-b border-slate-700 shadow-sm">
//                   <tr>
//                     <th className="px-4 py-3 font-medium">Time / Date</th>
//                     <th className="px-4 py-3 font-medium">Temp</th>
//                     <th className="px-4 py-3 font-medium">Humidity</th>
//                   </tr>
//                 </thead>
//                 <tbody className="divide-y divide-slate-700/50">
//                   {filteredHistory.length > 0 ? (
//                     filteredHistory.map((row, idx) => (
//                       <tr key={idx} className="hover:bg-slate-800/80 transition-colors text-slate-300">
//                         <td className="px-4 py-3">{row.Timestamp || row.Date}</td>
//                         <td className="px-4 py-3 font-mono">{row.Temperature}°C</td>
//                         <td className="px-4 py-3 font-mono">{row.Humidity}%</td>
//                       </tr>
//                     ))
//                   ) : (
//                     <tr>
//                       <td colSpan="3" className="px-4 py-8 text-center text-slate-500">
//                         No records match the current date filter.
//                       </td>
//                     </tr>
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         </div>

//       </div>

//       {/* 8. & 9. ACTIONS (Outside of the PDF wrapper) */}
//       <div className="max-w-7xl mx-auto flex justify-end gap-4 mt-8">
//         <button 
//           onClick={() => navigate(-1)}
//           className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700 px-6 py-3 rounded-xl text-sm font-medium text-slate-300 shadow-lg"
//         >
//           <ArrowLeft size={18} /> Back to Normal Diagnosis
//         </button>
//         <button 
//           onClick={downloadPDF}
//           className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 transition-colors px-6 py-3 rounded-xl text-sm font-medium text-white shadow-lg shadow-emerald-900/50"
//         >
//           <Download size={18} /> Export PDF Report
//         </button>
//       </div>

//     </div>
//   );
// }

// export default AdvancedDiagnosis;













// import React, { useState, useEffect, useRef } from "react";
// import { useNavigate } from "react-router-dom";
// import Webcam from "react-webcam";
// import jsPDF from "jspdf";
// import html2canvas from "html2canvas";
// import toast, { Toaster } from "react-hot-toast";
// import {
//   UploadCloud,
//   Camera,
//   Thermometer,
//   Droplets,
//   ShieldAlert,
//   Activity,
//   Download,
//   RefreshCw,
//   Settings2,
//   CalendarDays,
//   ArrowLeft,
//   Calendar,
//   BrainCircuit,
//   AlertTriangle
// } from "lucide-react";

// import {
//   Chart as ChartJS,
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   Tooltip,
//   Legend,
//   Filler
// } from "chart.js";
// import { Line } from "react-chartjs-2";

// ChartJS.register(
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   Tooltip,
//   Legend,
//   Filler
// );

// export default function AdvancedDiagnosis() {
//   const webcamRef = useRef(null);
//   const reportRef = useRef(null);
//   const navigate = useNavigate();

//   // States
//   const [preview, setPreview] = useState(null);
//   const [file, setFile] = useState(null);
//   const [showCamera, setShowCamera] = useState(false);
//   const [diagnosisText, setDiagnosisText] = useState("Awaiting image and sensor data...");
//   const [isLoading, setIsLoading] = useState(false);

//   // Environmental States
//   const [iotData, setIotData] = useState({ temperature: null, humidity: null, device_id: null });
//   const [temperature, setTemperature] = useState("");
//   const [humidity, setHumidity] = useState("");
//   const [historyData, setHistoryData] = useState([]);

//   // Thresholds & Filters
//   const [tempThreshold, setTempThreshold] = useState(40);
//   const [humidityThreshold, setHumidityThreshold] = useState(70);
//   const [startDate, setStartDate] = useState("");
//   const [endDate, setEndDate] = useState("");

//   // ---------- 1. Fetch Live IoT Data ----------
//   useEffect(() => {
//     const fetchIoT = async () => {
//       try {
//         const res = await fetch("http://127.0.0.1:5001/iot-data");
//         const data = await res.json();
//         if (!data.error) {
//           setIotData({
//             temperature: data.temperature,
//             humidity: data.humidity,
//             device_id: data.device_id || "ESP32-01"
//           });
//         }
//       } catch (err) {
//         // Silently handle to avoid console spam
//       }
//     };
//     fetchIoT();
//     const interval = setInterval(fetchIoT, 3000);
//     return () => clearInterval(interval);
//   }, []);

//   // ---------- Live Alerts ----------
//   useEffect(() => {
//     if (iotData.temperature !== null && iotData.temperature > tempThreshold) {
//       toast.error(`LIVE ALERT: Temp exceeds ${tempThreshold}°C`, { id: "temp-alert", duration: 3000 });
//     }
//     if (iotData.humidity !== null && iotData.humidity > humidityThreshold) {
//       toast.error(`LIVE ALERT: Humidity exceeds ${humidityThreshold}%`, { id: "hum-alert", duration: 3000 });
//     }
//   }, [iotData.temperature, iotData.humidity, tempThreshold, humidityThreshold]);

//   // ---------- Fetch History ----------
//   useEffect(() => {
//     const fetchHistory = async () => {
//       try {
//         const res = await fetch("http://127.0.0.1:5001/historical-data");
//         const data = await res.json();
//         if (Array.isArray(data)) {
//           setHistoryData(data.slice(-20));
//         }
//       } catch (err) {}
//     };
//     fetchHistory();
//   }, []);

//   // ---------- Image Handling ----------
//   const previewImage = (e) => {
//     const selectedFile = e.target.files[0];
//     if (!selectedFile) return;
//     setFile(selectedFile);
//     setPreview(URL.createObjectURL(selectedFile));
//     setShowCamera(false);
//   };

//   const capture = () => {
//     const imageSrc = webcamRef.current.getScreenshot();
//     setPreview(imageSrc);
//     fetch(imageSrc)
//       .then(res => res.blob())
//       .then(blob => {
//         const file = new File([blob], "capture.jpg", { type: "image/jpeg" });
//         setFile(file);
//         setShowCamera(false);
//       });
//   };

//   // ---------- Run AI Diagnosis ----------
//   const runDiagnosis = async () => {
//     if (!file) {
//       toast.error("Upload or capture an image first");
//       return;
//     }
//     setIsLoading(true);
//     setDiagnosisText("Analyzing image...");
//     const formData = new FormData();
//     formData.append("file", file);

//     try {
//       const res = await fetch("http://127.0.0.1:5001/predict", { method: "POST", body: formData });
//       const data = await res.json();
      
//       let resultText = data.prediction 
//         ? `Prediction: ${data.prediction} (${data.confidence}% confidence)`
//         : "No disease detected";

//       let warnings = [];
//       if (temperature && temperature > tempThreshold) warnings.push(`⚠ Env Temp (${temperature}°C) exceeds safe threshold`);
//       if (humidity && humidity > humidityThreshold) warnings.push(`⚠ Env Humidity (${humidity}%) exceeds safe threshold`);
      
//       if (warnings.length > 0) resultText += "\n\n" + warnings.join("\n");
//       setDiagnosisText(resultText);
//     } catch {
//       setDiagnosisText("Server error or Model offline.");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const syncSensors = () => {
//     if (iotData.temperature !== null) setTemperature(iotData.temperature);
//     if (iotData.humidity !== null) setHumidity(iotData.humidity);
//     toast.success("Synced with live sensors");
//   };

//   // ---------- Generate PDF Report ----------
//   const downloadPDF = async () => {
//     const element = reportRef.current;
//     if (!element) return;
    
//     const wasCameraOpen = showCamera;
//     if (wasCameraOpen) setShowCamera(false);

//     toast.loading("Generating PDF...", { id: "pdf" });
//     const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
//     const data = canvas.toDataURL("image/png");
//     const pdf = new jsPDF("p", "mm", "a4");
    
//     const pdfWidth = pdf.internal.pageSize.getWidth();
//     const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
//     pdf.addImage(data, "PNG", 0, 0, pdfWidth, pdfHeight);
//     pdf.save("advanced_diagnosis_report.pdf");
//     toast.success("Report Downloaded!", { id: "pdf" });

//     if (wasCameraOpen) setShowCamera(true);
//   };

//   // ---------- Data Filtering ----------
//   const filteredHistory = historyData.filter(item => {
//     if (!startDate && !endDate) return true;
//     const date = new Date(item.Timestamp || item.Date);
//     if (startDate && date < new Date(startDate)) return false;
//     if (endDate && date > new Date(endDate)) return false;
//     return true;
//   });

//   const chartLabels = filteredHistory.map(i => i.Timestamp || "");

//   const chartOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: { legend: { labels: { color: '#64748B', font: { family: 'inherit', weight: 'bold' } } } },
//     scales: {
//       y: { grid: { color: '#F1F5F9' }, ticks: { color: '#94A3B8', font: { family: 'inherit' } }, border: { display: false } },
//       x: { grid: { display: false }, ticks: { color: '#94A3B8', font: { family: 'inherit' }, maxRotation: 0 }, border: { display: false } },
//     }
//   };

//   const tempChart = {
//     labels: chartLabels,
//     datasets: [
//       { label: "Temperature °C", data: filteredHistory.map(i => i.Temperature), borderColor: "#F97316", backgroundColor: "rgba(249, 115, 22, 0.1)", tension: 0.4, fill: true },
//       { label: "Temp Threshold", data: filteredHistory.map(() => tempThreshold), borderColor: "#EF4444", borderDash: [5, 5], pointRadius: 0 }
//     ]
//   };

//   const humChart = {
//     labels: chartLabels,
//     datasets: [
//       { label: "Humidity %", data: filteredHistory.map(i => i.Humidity), borderColor: "#3B82F6", backgroundColor: "rgba(59, 130, 246, 0.1)", tension: 0.4, fill: true },
//       { label: "Humidity Threshold", data: filteredHistory.map(() => humidityThreshold), borderColor: "#EF4444", borderDash: [5, 5], pointRadius: 0 }
//     ]
//   };

//   return (
//     <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
//       <Toaster position="top-right" />

//       {/* HEADER WITH ACTIONS */}
//       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-5 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] gap-3">
//         <div className="flex items-center gap-4">
//           <div className="w-12 h-12 rounded-xl bg-violet-100/50 flex items-center justify-center text-violet-500 border border-violet-100 shrink-0">
//             <BrainCircuit size={24} />
//           </div>
//           <div>
//             <h2 className="text-2xl font-black text-slate-800 tracking-tight">Advanced Diagnostics</h2>
//             <p className="text-slate-500 font-medium text-sm">IoT Monitored Disease Prediction & PDF Export</p>
//           </div>
//         </div>
//         <div className="flex items-center gap-3 w-full sm:w-auto" data-html2canvas-ignore="true">
//           <button 
//             onClick={() => navigate(-1)}
//             className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-100 active:scale-95 transition-all whitespace-nowrap"
//           >
//             <ArrowLeft size={16} /> Standard Mode
//           </button>
//           <button 
//             onClick={downloadPDF}
//             className="flex items-center gap-2 px-4 py-2.5 bg-violet-500 text-white rounded-xl font-bold text-sm hover:bg-violet-600 active:scale-95 transition-all shadow-lg shadow-violet-500/25 whitespace-nowrap"
//           >
//             <Download size={16} /> Export PDF
//           </button>
//         </div>
//       </div>

//       {/* PDF REPORT WRAPPER */}
//       <div ref={reportRef} className="space-y-5 bg-transparent p-1 rounded-2xl">
        
//         {/* 1. LIVE SENSORS (Top Row) */}
//         <div className="grid grid-cols-2 gap-5">
//           <div className="bg-white p-5 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex flex-col justify-center items-center text-center relative overflow-hidden">
//             <div className={`absolute top-0 w-full h-1 ${iotData.temperature > tempThreshold ? 'bg-rose-500 animate-pulse' : 'bg-transparent'}`}></div>
//             <div className="flex items-center gap-2 mb-1 text-slate-400 font-bold text-xs uppercase tracking-wider">
//                <Thermometer className={iotData.temperature > tempThreshold ? "text-rose-500" : "text-slate-400"} size={16} />
//                Live Temp
//             </div>
//             <div className={`text-4xl font-black tracking-tight mt-1 ${iotData.temperature > tempThreshold ? 'text-rose-500' : 'text-slate-800'}`}>
//               {iotData.temperature ?? "--"}<span className="text-xl opacity-50 ml-1">°C</span>
//             </div>
//           </div>

//           <div className="bg-white p-5 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex flex-col justify-center items-center text-center relative overflow-hidden">
//             <div className={`absolute top-0 w-full h-1 ${iotData.humidity > humidityThreshold ? 'bg-blue-500 animate-pulse' : 'bg-transparent'}`}></div>
//             <div className="flex items-center gap-2 mb-1 text-slate-400 font-bold text-xs uppercase tracking-wider">
//                <Droplets className={iotData.humidity > humidityThreshold ? "text-blue-500" : "text-slate-400"} size={16} />
//                Live Humidity
//             </div>
//             <div className={`text-4xl font-black tracking-tight mt-1 ${iotData.humidity > humidityThreshold ? 'text-blue-500' : 'text-slate-800'}`}>
//               {iotData.humidity ?? "--"}<span className="text-xl opacity-50 ml-1">%</span>
//             </div>
//           </div>
//         </div>

//         {/* INPUT GRID (Media, Alerts, Context) */}
//         <div className="grid lg:grid-cols-2 gap-5">
          
//           {/* 2. MEDIA SOURCE */}
//           <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex flex-col gap-6">
//             <div className="flex items-center gap-3">
//               <div className="w-9 h-9 rounded-xl bg-blue-100/50 flex items-center justify-center text-blue-500 border border-blue-100">
//                 <Camera size={18} />
//               </div>
//               <div>
//                 <h3 className="text-base font-bold text-slate-800">Media Source</h3>
//                 <p className="text-xs text-slate-400 font-medium">Capture or upload sample</p>
//               </div>
//             </div>
            
//             <div className="flex flex-wrap gap-3" data-html2canvas-ignore="true">
//               <label className="flex items-center justify-center gap-2 bg-slate-50 hover:bg-white border border-slate-200 transition-all px-4 py-2.5 rounded-xl cursor-pointer shadow-sm flex-1 text-sm font-bold text-slate-600 hover:text-emerald-600 hover:border-emerald-300">
//                 <UploadCloud size={16} />
//                 <span>Upload File</span>
//                 <input type="file" hidden accept="image/*" onChange={previewImage} />
//               </label>
//               <button 
//                 onClick={() => setShowCamera(!showCamera)} 
//                 className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl transition-all shadow-sm border flex-1 text-sm font-bold ${showCamera ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-white hover:text-blue-600 hover:border-blue-300'}`}
//               >
//                 <Camera size={16} />
//                 <span>{showCamera ? "Close Camera" : "Use Webcam"}</span>
//               </button>
//             </div>

//             {showCamera && (
//               <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 relative shadow-inner">
//                 <Webcam ref={webcamRef} screenshotFormat="image/jpeg" className="w-full" />
//                 <button 
//                   onClick={capture} 
//                   className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white text-slate-800 px-6 py-2.5 rounded-full shadow-lg font-bold text-sm hover:scale-105 active:scale-95 transition-all"
//                 >
//                   📸 Capture Photo
//                 </button>
//               </div>
//             )}

//             {preview && !showCamera && (
//               <div className="rounded-2xl overflow-hidden border border-slate-100 bg-slate-50 flex justify-center h-56 p-2 shadow-inner">
//                 <img src={preview} alt="preview" className="h-full w-full object-contain rounded-xl" />
//               </div>
//             )}
            
//             {!preview && !showCamera && (
//                <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center h-56 text-slate-400">
//                   <UploadCloud size={32} className="mb-2 text-slate-300" />
//                   <p className="text-sm font-bold text-slate-500">No Image Selected</p>
//                </div>
//             )}
//           </div>

//           <div className="flex flex-col gap-5">
//             {/* 3. ALERT THRESHOLDS */}
//             <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)]">
//               <div className="flex items-center gap-3 mb-5">
//                 <div className="w-9 h-9 rounded-xl bg-amber-100/50 flex items-center justify-center text-amber-500 border border-amber-100">
//                   <ShieldAlert size={18} />
//                 </div>
//                 <div>
//                   <h3 className="text-base font-bold text-slate-800">Alert Limits</h3>
//                   <p className="text-xs text-slate-400 font-medium">Trigger warnings dynamically</p>
//                 </div>
//               </div>
//               <div className="grid grid-cols-2 gap-4">
//                 <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
//                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1">Max Temp (°C)</label>
//                   <input type="number" value={tempThreshold} onChange={(e) => setTempThreshold(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-rose-500 font-bold focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none transition-all" />
//                 </div>
//                 <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
//                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1">Max Hum (%)</label>
//                   <input type="number" value={humidityThreshold} onChange={(e) => setHumidityThreshold(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-blue-500 font-bold focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all" />
//                 </div>
//               </div>
//             </div>

//             {/* 4. ENVIRONMENTAL CONTEXT */}
//             <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex-1">
//               <div className="flex justify-between items-center mb-5">
//                 <div className="flex items-center gap-3">
//                   <div className="w-9 h-9 rounded-xl bg-emerald-100/50 flex items-center justify-center text-emerald-500 border border-emerald-100">
//                     <Settings2 size={18} />
//                   </div>
//                   <div>
//                     <h3 className="text-base font-bold text-slate-800">Context Inputs</h3>
//                   </div>
//                 </div>
//                 <button 
//                   onClick={syncSensors} 
//                   data-html2canvas-ignore="true"
//                   className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 hover:bg-white text-slate-600 text-xs font-bold rounded-lg transition-all border border-slate-200 hover:text-emerald-600 hover:border-emerald-300 shadow-sm"
//                 >
//                   <RefreshCw size={14} /> Sync Sensors
//                 </button>
//               </div>
//               <div className="flex gap-4">
//                 <div className="relative flex-1">
//                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400"><Thermometer size={18} /></div>
//                   <input type="number" placeholder="Temp (°C)" value={temperature} onChange={(e) => setTemperature(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-semibold text-slate-700 text-sm" />
//                 </div>
//                 <div className="relative flex-1">
//                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400"><Droplets size={18} /></div>
//                   <input type="number" placeholder="Humidity (%)" value={humidity} onChange={(e) => setHumidity(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-semibold text-slate-700 text-sm" />
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* 5. DIAGNOSIS ENGINE */}
//         <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-6 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex flex-col gap-4 relative overflow-hidden text-white">
//           <div className="absolute -right-6 -top-6 w-32 h-32 bg-violet-500/20 rounded-full blur-2xl pointer-events-none" />
          
//           <div className="flex items-center gap-2 text-slate-400 font-semibold text-xs relative z-10 uppercase tracking-wider">
//             <Activity size={14} className="text-violet-400" />
//             Diagnosis Engine Output
//           </div>
          
//           <div className="relative z-10 bg-slate-900/50 border border-slate-700 rounded-xl p-5 border-l-4 border-l-violet-500 shadow-inner font-medium whitespace-pre-wrap min-h-[80px] flex items-center leading-relaxed">
//             {diagnosisText}
//           </div>
          
//           <button
//             onClick={runDiagnosis}
//             disabled={!file || isLoading}
//             data-html2canvas-ignore="true"
//             className="w-full bg-violet-500 hover:bg-violet-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-white font-bold py-3.5 rounded-xl shadow-lg shadow-violet-500/25 active:scale-[0.98] disabled:active:scale-100 flex justify-center items-center gap-2 relative z-10 mt-2 text-base"
//           >
//             {isLoading ? <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Processing AI Model...</> : "Run Full AI Analysis"}
//           </button>
//         </div>

//         {/* 6. CHARTS & FILTERS */}
//         <div className="pt-2">
//           <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-5 px-1">
//             <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
//                Historical Analytics
//             </h2>
            
//             <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200" data-html2canvas-ignore="true">
//               <div className="flex items-center gap-2 px-2">
//                 <CalendarDays size={14} className="text-slate-400" />
//                 <input type="datetime-local" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="bg-transparent text-xs font-semibold text-slate-600 outline-none" />
//               </div>
//               <span className="text-slate-300">|</span>
//               <div className="flex items-center gap-2 px-2">
//                 <input type="datetime-local" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="bg-transparent text-xs font-semibold text-slate-600 outline-none" />
//               </div>
//             </div>
//           </div>

//           <div className="grid lg:grid-cols-2 gap-5 mb-5">
//             <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex flex-col">
//               <div className="flex items-center gap-3 mb-5">
//                 <div className="w-9 h-9 rounded-xl bg-orange-100/50 flex items-center justify-center text-orange-500 border border-orange-100">
//                   <Thermometer size={18} />
//                 </div>
//                 <div>
//                   <h3 className="text-base font-bold text-slate-800">Temperature Trend</h3>
//                 </div>
//               </div>
//               <div className="flex-1 h-56 relative">
//                 <Line data={tempChart} options={chartOptions} />
//               </div>
//             </div>

//             <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex flex-col">
//               <div className="flex items-center gap-3 mb-5">
//                  <div className="w-9 h-9 rounded-xl bg-blue-100/50 flex items-center justify-center text-blue-500 border border-blue-100">
//                   <Droplets size={18} />
//                 </div>
//                 <div>
//                   <h3 className="text-base font-bold text-slate-800">Humidity Trend</h3>
//                 </div>
//               </div>
//               <div className="flex-1 h-56 relative">
//                 <Line data={humChart} options={chartOptions} />
//               </div>
//             </div>
//           </div>
          
//           {/* 7. DATA LOGS */}
//           <div className="bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex flex-col overflow-hidden border border-slate-100">
//             <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100">
//               <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 border border-slate-200">
//                 <Calendar size={18} />
//               </div>
//               <div>
//                 <h3 className="text-base font-bold text-slate-800">Filtered Data Logs</h3>
//                 <p className="text-xs text-slate-400 font-medium">Recorded environmental limits</p>
//               </div>
//             </div>
//             <div className="overflow-y-auto max-h-[250px]">
//               <table className="w-full text-left text-sm whitespace-nowrap">
//                 <thead className="sticky top-0 bg-slate-50 z-10">
//                   <tr className="text-slate-400 text-xs font-black uppercase tracking-wider">
//                     <th className="px-6 py-3">Time / Date</th>
//                     <th className="px-6 py-3 text-center">Temp (°C)</th>
//                     <th className="px-6 py-3 text-center">Humidity (%)</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {filteredHistory.length > 0 ? (
//                     filteredHistory.map((row, idx) => (
//                       <tr key={idx} className="border-t border-slate-50 hover:bg-slate-50/80 transition-colors">
//                         <td className="px-6 py-2.5 font-medium text-slate-600 text-xs">{row.Timestamp || row.Date}</td>
//                         <td className="px-6 py-2.5 text-center font-bold text-slate-700">{row.Temperature}°</td>
//                         <td className="px-6 py-2.5 text-center font-bold text-slate-700">{row.Humidity}%</td>
//                       </tr>
//                     ))
//                   ) : (
//                     <tr>
//                       <td colSpan="3" className="px-6 py-8 text-center text-slate-400 font-medium text-sm">
//                         No records match the current date filter.
//                       </td>
//                     </tr>
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         </div>

//       </div>
//     </div>
//   );
// }


import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Webcam from "react-webcam";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import toast, { Toaster } from "react-hot-toast";
import {
  UploadCloud,
  Camera,
  Thermometer,
  Droplets,
  ShieldAlert,
  Activity,
  Download,
  RefreshCw,
  Settings2,
  CalendarDays,
  ArrowLeft,
  Calendar,
  BrainCircuit,
  Image as ImageIcon // Imported Image Icon
} from "lucide-react";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);

export default function AdvancedDiagnosis() {
  const webcamRef = useRef(null);
  const reportRef = useRef(null);
  const navigate = useNavigate();

  // States
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const [diagnosisText, setDiagnosisText] = useState("Awaiting image and sensor data...");
  const [isLoading, setIsLoading] = useState(false);
  const [visualResult, setVisualResult] = useState(null); // Added state for visual diagnostics

  // Environmental States
  const [iotData, setIotData] = useState({ temperature: null, humidity: null, device_id: null });
  const [temperature, setTemperature] = useState("");
  const [humidity, setHumidity] = useState("");
  const [historyData, setHistoryData] = useState([]);

  // Thresholds & Filters
  const [tempThreshold, setTempThreshold] = useState(40);
  const [humidityThreshold, setHumidityThreshold] = useState(70);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // ---------- 1. Fetch Live IoT Data ----------
  useEffect(() => {
    const fetchIoT = async () => {
      try {
        const res = await fetch("http://127.0.0.1:5001/iot-data");
        const data = await res.json();
        if (!data.error) {
          setIotData({
            temperature: data.temperature,
            humidity: data.humidity,
            device_id: data.device_id || "ESP32-01"
          });
        }
      } catch (err) {
        // Silently handle to avoid console spam
      }
    };
    fetchIoT();
    const interval = setInterval(fetchIoT, 3000);
    return () => clearInterval(interval);
  }, []);

  // ---------- Live Alerts ----------
  useEffect(() => {
    if (iotData.temperature !== null && iotData.temperature > tempThreshold) {
      toast.error(`LIVE ALERT: Temp exceeds ${tempThreshold}°C`, { id: "temp-alert", duration: 3000 });
    }
    if (iotData.humidity !== null && iotData.humidity > humidityThreshold) {
      toast.error(`LIVE ALERT: Humidity exceeds ${humidityThreshold}%`, { id: "hum-alert", duration: 3000 });
    }
  }, [iotData.temperature, iotData.humidity, tempThreshold, humidityThreshold]);

  // ---------- Fetch History ----------
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch("http://127.0.0.1:5001/historical-data");
        const data = await res.json();
        if (Array.isArray(data)) {
          setHistoryData(data.slice(-20));
        }
      } catch (err) {}
    };
    fetchHistory();
  }, []);

  // ---------- Image Handling ----------
  const previewImage = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setShowCamera(false);
    setVisualResult(null); // Clear previous visual results
    setDiagnosisText("Awaiting image and sensor data...");
  };

  const capture = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    setPreview(imageSrc);
    fetch(imageSrc)
      .then(res => res.blob())
      .then(blob => {
        const file = new File([blob], "capture.jpg", { type: "image/jpeg" });
        setFile(file);
        setShowCamera(false);
        setVisualResult(null); // Clear previous visual results
        setDiagnosisText("Awaiting image and sensor data...");
      });
  };

  // ---------- Run AI Diagnosis ----------
  const runDiagnosis = async () => {
    if (!file) {
      toast.error("Upload or capture an image first");
      return;
    }
    setIsLoading(true);
    setDiagnosisText("Analyzing image...");
    setVisualResult(null);
    
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://127.0.0.1:5001/predict", { method: "POST", body: formData });
      const data = await res.json();
      
      let resultText = data.prediction 
        ? `Prediction: ${data.prediction} (${data.confidence}% confidence)`
        : "No disease detected";

      let warnings = [];
      if (temperature && temperature > tempThreshold) warnings.push(`⚠ Env Temp (${temperature}°C) exceeds safe threshold`);
      if (humidity && humidity > humidityThreshold) warnings.push(`⚠ Env Humidity (${humidity}%) exceeds safe threshold`);
      
      if (warnings.length > 0) resultText += "\n\n" + warnings.join("\n");
      setDiagnosisText(resultText);

      // Map the visual diagnosis layers if the backend provides them
      if (data.segmentation || data.boundary || data.heatmap || data.attention_map) {
        setVisualResult({
          segmentation: data.segmentation,
          boundary: data.boundary,
          heatmap: data.heatmap,
          attention_map: data.attention_map // Optional extra layer you can provide from backend
        });
      }

    } catch {
      setDiagnosisText("Server error or Model offline.");
    } finally {
      setIsLoading(false);
    }
  };

  const syncSensors = () => {
    if (iotData.temperature !== null) setTemperature(iotData.temperature);
    if (iotData.humidity !== null) setHumidity(iotData.humidity);
    toast.success("Synced with live sensors");
  };

  // ---------- Generate PDF Report ----------
  const downloadPDF = async () => {
    const element = reportRef.current;
    if (!element) return;
    
    const wasCameraOpen = showCamera;
    if (wasCameraOpen) setShowCamera(false);

    toast.loading("Generating PDF...", { id: "pdf" });
    const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
    const data = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
    pdf.addImage(data, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save("advanced_diagnosis_report.pdf");
    toast.success("Report Downloaded!", { id: "pdf" });

    if (wasCameraOpen) setShowCamera(true);
  };

  // ---------- Data Filtering ----------
  const filteredHistory = historyData.filter(item => {
    if (!startDate && !endDate) return true;
    const date = new Date(item.Timestamp || item.Date);
    if (startDate && date < new Date(startDate)) return false;
    if (endDate && date > new Date(endDate)) return false;
    return true;
  });

  const chartLabels = filteredHistory.map(i => i.Timestamp || "");

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: '#64748B', font: { family: 'inherit', weight: 'bold' } } } },
    scales: {
      y: { grid: { color: '#F1F5F9' }, ticks: { color: '#94A3B8', font: { family: 'inherit' } }, border: { display: false } },
      x: { grid: { display: false }, ticks: { color: '#94A3B8', font: { family: 'inherit' }, maxRotation: 0 }, border: { display: false } },
    }
  };

  const tempChart = {
    labels: chartLabels,
    datasets: [
      { label: "Temperature °C", data: filteredHistory.map(i => i.Temperature), borderColor: "#F97316", backgroundColor: "rgba(249, 115, 22, 0.1)", tension: 0.4, fill: true },
      { label: "Temp Threshold", data: filteredHistory.map(() => tempThreshold), borderColor: "#EF4444", borderDash: [5, 5], pointRadius: 0 }
    ]
  };

  const humChart = {
    labels: chartLabels,
    datasets: [
      { label: "Humidity %", data: filteredHistory.map(i => i.Humidity), borderColor: "#3B82F6", backgroundColor: "rgba(59, 130, 246, 0.1)", tension: 0.4, fill: true },
      { label: "Humidity Threshold", data: filteredHistory.map(() => humidityThreshold), borderColor: "#EF4444", borderDash: [5, 5], pointRadius: 0 }
    ]
  };

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Toaster position="top-right" />

      {/* HEADER WITH ACTIONS */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-5 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] gap-3">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-violet-100/50 flex items-center justify-center text-violet-500 border border-violet-100 shrink-0">
            <BrainCircuit size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Advanced Diagnostics</h2>
            <p className="text-slate-500 font-medium text-sm">IoT Monitored Disease Prediction & PDF Export</p>
          </div>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto" data-html2canvas-ignore="true">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-100 active:scale-95 transition-all whitespace-nowrap"
          >
            <ArrowLeft size={16} /> Standard Mode
          </button>
          <button 
            onClick={downloadPDF}
            className="flex items-center gap-2 px-4 py-2.5 bg-violet-500 text-white rounded-xl font-bold text-sm hover:bg-violet-600 active:scale-95 transition-all shadow-lg shadow-violet-500/25 whitespace-nowrap"
          >
            <Download size={16} /> Export PDF
          </button>
        </div>
      </div>

      {/* PDF REPORT WRAPPER */}
      <div ref={reportRef} className="space-y-5 bg-transparent p-1 rounded-2xl">
        
        {/* 1. LIVE SENSORS (Top Row) */}
        <div className="grid grid-cols-2 gap-5">
          <div className="bg-white p-5 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex flex-col justify-center items-center text-center relative overflow-hidden">
            <div className={`absolute top-0 w-full h-1 ${iotData.temperature > tempThreshold ? 'bg-rose-500 animate-pulse' : 'bg-transparent'}`}></div>
            <div className="flex items-center gap-2 mb-1 text-slate-400 font-bold text-xs uppercase tracking-wider">
               <Thermometer className={iotData.temperature > tempThreshold ? "text-rose-500" : "text-slate-400"} size={16} />
               Live Temp
            </div>
            <div className={`text-4xl font-black tracking-tight mt-1 ${iotData.temperature > tempThreshold ? 'text-rose-500' : 'text-slate-800'}`}>
              {iotData.temperature ?? "--"}<span className="text-xl opacity-50 ml-1">°C</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex flex-col justify-center items-center text-center relative overflow-hidden">
            <div className={`absolute top-0 w-full h-1 ${iotData.humidity > humidityThreshold ? 'bg-blue-500 animate-pulse' : 'bg-transparent'}`}></div>
            <div className="flex items-center gap-2 mb-1 text-slate-400 font-bold text-xs uppercase tracking-wider">
               <Droplets className={iotData.humidity > humidityThreshold ? "text-blue-500" : "text-slate-400"} size={16} />
               Live Humidity
            </div>
            <div className={`text-4xl font-black tracking-tight mt-1 ${iotData.humidity > humidityThreshold ? 'text-blue-500' : 'text-slate-800'}`}>
              {iotData.humidity ?? "--"}<span className="text-xl opacity-50 ml-1">%</span>
            </div>
          </div>
        </div>

        {/* INPUT GRID (Media, Alerts, Context) */}
        <div className="grid lg:grid-cols-2 gap-5">
          
          {/* 2. MEDIA SOURCE */}
          <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-100/50 flex items-center justify-center text-blue-500 border border-blue-100">
                <Camera size={18} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">Media Source</h3>
                <p className="text-xs text-slate-400 font-medium">Capture or upload sample</p>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-3" data-html2canvas-ignore="true">
              <label className="flex items-center justify-center gap-2 bg-slate-50 hover:bg-white border border-slate-200 transition-all px-4 py-2.5 rounded-xl cursor-pointer shadow-sm flex-1 text-sm font-bold text-slate-600 hover:text-emerald-600 hover:border-emerald-300">
                <UploadCloud size={16} />
                <span>Upload File</span>
                <input type="file" hidden accept="image/*" onChange={previewImage} />
              </label>
              <button 
                onClick={() => setShowCamera(!showCamera)} 
                className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl transition-all shadow-sm border flex-1 text-sm font-bold ${showCamera ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-white hover:text-blue-600 hover:border-blue-300'}`}
              >
                <Camera size={16} />
                <span>{showCamera ? "Close Camera" : "Use Webcam"}</span>
              </button>
            </div>

            {showCamera && (
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 relative shadow-inner">
                <Webcam ref={webcamRef} screenshotFormat="image/jpeg" className="w-full" />
                <button 
                  onClick={capture} 
                  className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white text-slate-800 px-6 py-2.5 rounded-full shadow-lg font-bold text-sm hover:scale-105 active:scale-95 transition-all"
                >
                  📸 Capture Photo
                </button>
              </div>
            )}

            {preview && !showCamera && (
              <div className="rounded-2xl overflow-hidden border border-slate-100 bg-slate-50 flex justify-center h-56 p-2 shadow-inner">
                <img src={preview} alt="preview" className="h-full w-full object-contain rounded-xl" />
              </div>
            )}
            
            {!preview && !showCamera && (
               <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center h-56 text-slate-400">
                  <UploadCloud size={32} className="mb-2 text-slate-300" />
                  <p className="text-sm font-bold text-slate-500">No Image Selected</p>
               </div>
            )}
          </div>

          <div className="flex flex-col gap-5">
            {/* 3. ALERT THRESHOLDS */}
            <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)]">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-xl bg-amber-100/50 flex items-center justify-center text-amber-500 border border-amber-100">
                  <ShieldAlert size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">Alert Limits</h3>
                  <p className="text-xs text-slate-400 font-medium">Trigger warnings dynamically</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1">Max Temp (°C)</label>
                  <input type="number" value={tempThreshold} onChange={(e) => setTempThreshold(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-rose-500 font-bold focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none transition-all" />
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1">Max Hum (%)</label>
                  <input type="number" value={humidityThreshold} onChange={(e) => setHumidityThreshold(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-blue-500 font-bold focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all" />
                </div>
              </div>
            </div>

            {/* 4. ENVIRONMENTAL CONTEXT */}
            <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex-1">
              <div className="flex justify-between items-center mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100/50 flex items-center justify-center text-emerald-500 border border-emerald-100">
                    <Settings2 size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-800">Context Inputs</h3>
                  </div>
                </div>
                <button 
                  onClick={syncSensors} 
                  data-html2canvas-ignore="true"
                  className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 hover:bg-white text-slate-600 text-xs font-bold rounded-lg transition-all border border-slate-200 hover:text-emerald-600 hover:border-emerald-300 shadow-sm"
                >
                  <RefreshCw size={14} /> Sync Sensors
                </button>
              </div>
              <div className="flex gap-4">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400"><Thermometer size={18} /></div>
                  <input type="number" placeholder="Temp (°C)" value={temperature} onChange={(e) => setTemperature(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-semibold text-slate-700 text-sm" />
                </div>
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400"><Droplets size={18} /></div>
                  <input type="number" placeholder="Humidity (%)" value={humidity} onChange={(e) => setHumidity(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-semibold text-slate-700 text-sm" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 5. DIAGNOSIS ENGINE */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-6 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex flex-col gap-4 relative overflow-hidden text-white">
          <div className="absolute -right-6 -top-6 w-32 h-32 bg-violet-500/20 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center gap-2 text-slate-400 font-semibold text-xs relative z-10 uppercase tracking-wider">
            <Activity size={14} className="text-violet-400" />
            Diagnosis Engine Output
          </div>
          
          <div className="relative z-10 bg-slate-900/50 border border-slate-700 rounded-xl p-5 border-l-4 border-l-violet-500 shadow-inner font-medium whitespace-pre-wrap min-h-[80px] flex items-center leading-relaxed">
            {diagnosisText}
          </div>
          
          <button
            onClick={runDiagnosis}
            disabled={!file || isLoading}
            data-html2canvas-ignore="true"
            className="w-full bg-violet-500 hover:bg-violet-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-white font-bold py-3.5 rounded-xl shadow-lg shadow-violet-500/25 active:scale-[0.98] disabled:active:scale-100 flex justify-center items-center gap-2 relative z-10 mt-2 text-base"
          >
            {isLoading ? <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Processing AI Model...</> : "Run Full AI Analysis"}
          </button>
        </div>

        {/* 5.5 NEW: VISUAL DIAGNOSTICS */}
        {visualResult && (
          <div className="bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] overflow-hidden border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 border border-slate-200">
                <ImageIcon size={18} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">Visual Diagnostics</h3>
                <p className="text-xs text-slate-400 font-medium">AI-generated mapping and bounds</p>
              </div>
            </div>
            
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Segmentation */}
              {visualResult.segmentation && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                     <h4 className="text-sm font-bold text-slate-700">Segmentation Map</h4>
                     <span className="text-[10px] font-black uppercase tracking-wider bg-indigo-50 text-indigo-500 px-2 py-0.5 rounded-md">Mask</span>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                    <img src={`data:image/png;base64,${visualResult.segmentation}`} alt="segmentation" className="w-full h-auto rounded-lg" />
                  </div>
                </div>
              )}

              {/* Boundary */}
              {visualResult.boundary && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                     <h4 className="text-sm font-bold text-slate-700">Boundary Detection</h4>
                     <span className="text-[10px] font-black uppercase tracking-wider bg-rose-50 text-rose-500 px-2 py-0.5 rounded-md">Edge</span>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                    <img src={`data:image/png;base64,${visualResult.boundary}`} alt="boundary" className="w-full h-auto rounded-lg" />
                  </div>
                </div>
              )}

              {/* Heatmap */}
              {visualResult.heatmap && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                     <h4 className="text-sm font-bold text-slate-700">Thermal Heatmap</h4>
                     <span className="text-[10px] font-black uppercase tracking-wider bg-orange-50 text-orange-500 px-2 py-0.5 rounded-md">Density</span>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                    <img src={`data:image/png;base64,${visualResult.heatmap}`} alt="heatmap" className="w-full h-auto rounded-lg" />
                  </div>
                </div>
              )}

              {/* Attention Focus (Extra) */}
              {visualResult.attention_map && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                     <h4 className="text-sm font-bold text-slate-700">Attention Focus</h4>
                     <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-500 px-2 py-0.5 rounded-md">AI Focus</span>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                    <img src={`data:image/png;base64,${visualResult.attention_map}`} alt="attention" className="w-full h-auto rounded-lg" />
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

        {/* 6. CHARTS & FILTERS */}
        <div className="pt-2">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-5 px-1">
            <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
               Historical Analytics
            </h2>
            
            <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200" data-html2canvas-ignore="true">
              <div className="flex items-center gap-2 px-2">
                <CalendarDays size={14} className="text-slate-400" />
                <input type="datetime-local" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="bg-transparent text-xs font-semibold text-slate-600 outline-none" />
              </div>
              <span className="text-slate-300">|</span>
              <div className="flex items-center gap-2 px-2">
                <input type="datetime-local" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="bg-transparent text-xs font-semibold text-slate-600 outline-none" />
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-5 mb-5">
            <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex flex-col">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-xl bg-orange-100/50 flex items-center justify-center text-orange-500 border border-orange-100">
                  <Thermometer size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">Temperature Trend</h3>
                </div>
              </div>
              <div className="flex-1 h-56 relative">
                <Line data={tempChart} options={chartOptions} />
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex flex-col">
              <div className="flex items-center gap-3 mb-5">
                 <div className="w-9 h-9 rounded-xl bg-blue-100/50 flex items-center justify-center text-blue-500 border border-blue-100">
                  <Droplets size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">Humidity Trend</h3>
                </div>
              </div>
              <div className="flex-1 h-56 relative">
                <Line data={humChart} options={chartOptions} />
              </div>
            </div>
          </div>
          
          {/* 7. DATA LOGS */}
          <div className="bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex flex-col overflow-hidden border border-slate-100">
            <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 border border-slate-200">
                <Calendar size={18} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">Filtered Data Logs</h3>
                <p className="text-xs text-slate-400 font-medium">Recorded environmental limits</p>
              </div>
            </div>
            <div className="overflow-y-auto max-h-[250px]">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="sticky top-0 bg-slate-50 z-10">
                  <tr className="text-slate-400 text-xs font-black uppercase tracking-wider">
                    <th className="px-6 py-3">Time / Date</th>
                    <th className="px-6 py-3 text-center">Temp (°C)</th>
                    <th className="px-6 py-3 text-center">Humidity (%)</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.length > 0 ? (
                    filteredHistory.map((row, idx) => (
                      <tr key={idx} className="border-t border-slate-50 hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-2.5 font-medium text-slate-600 text-xs">{row.Timestamp || row.Date}</td>
                        <td className="px-6 py-2.5 text-center font-bold text-slate-700">{row.Temperature}°</td>
                        <td className="px-6 py-2.5 text-center font-bold text-slate-700">{row.Humidity}%</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" className="px-6 py-8 text-center text-slate-400 font-medium text-sm">
                        No records match the current date filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}