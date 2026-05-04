
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { diagnosisLogsAPI } from "../services/api";

import { 
  UploadCloud, Thermometer, Droplets, Activity, 
  RefreshCw, ShieldAlert, LineChart, Calendar,
  BrainCircuit, AlertTriangle, CheckCircle2, ArrowRight
} from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";

// --- Register ChartJS Components ---
ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler
);

export default function Diagnosis() {
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const captureInProgressRef = useRef(false);
  const latestPreviewUrlRef = useRef(null);
  const runPredictionRef = useRef(null);
  const temperatureRef = useRef("");
  const humidityRef = useRef("");

  const navigate = useNavigate();
  
  // Input States
  const [temperature, setTemperature] = useState("");
  const [humidity, setHumidity] = useState("");
  
  // App States
  const [diagnosisText, setDiagnosisText] = useState("Awaiting image upload...");
  const [isLoading, setIsLoading] = useState(false);
  const [cameraStatus, setCameraStatus] = useState("Connecting to ESP32 camera...");
  const [contextInfo, setContextInfo] = useState([]);
  
  // Data States
  const [iotData, setIotData] = useState({ temperature: null, humidity: null, device_id: null });
  const [historyData, setHistoryData] = useState([]);
  const [dateFilter, setDateFilter] = useState("");
  const [diagnosisLogs, setDiagnosisLogs] = useState([]);
  const [logFilters, setLogFilters] = useState({ start_date: "", end_date: "" });
  const [logsError, setLogsError] = useState("");

  useEffect(() => {
    temperatureRef.current = temperature;
    humidityRef.current = humidity;
  }, [temperature, humidity]);

  // --- 1. Auto-Refresh Live Data ---
  useEffect(() => {
    const fetchIoTData = async () => {
      try {
        const response = await fetch("http://127.0.0.1:5001/iot-data");
        const data = await response.json();
        if (!data.error) {
          setIotData({ 
            temperature: data.temperature, 
            humidity: data.humidity,
            device_id: data.device_id || "ESP32-01"
          });
        }
      } catch { 
        // Silently fail on network error
      }
    };
    fetchIoTData();
    const intervalId = setInterval(fetchIoTData, 2000);
    return () => clearInterval(intervalId);
  }, []);

  // --- 2. Fetch Historical Data ---
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch("http://127.0.0.1:5001/historical-data");
        const data = await response.json();
        if (Array.isArray(data)) {
          setHistoryData(data);
        }
      } catch {
        console.error("Failed to load history");
      }
    };
    fetchHistory();
  }, []);

  const fetchDiagnosisLogs = async (filters = logFilters) => {
    try {
      setLogsError("");
      const params = {};
      if (filters.start_date) params.start_date = filters.start_date;
      if (filters.end_date) params.end_date = filters.end_date;
      const response = await diagnosisLogsAPI.getAll(params);
      setDiagnosisLogs(response.data || []);
    } catch {
      setLogsError("Failed to load diagnosis logs.");
    }
  };

  useEffect(() => {
    fetchDiagnosisLogs();
  }, []);

  const saveLumpyDiagnosisLog = async (predictionData) => {
    const prediction = predictionData.prediction;
    const isLumpy = ["Lumpy", "Lumpy Disease", "Lumpy Skin Disease"].includes(prediction);
    if (!isLumpy) return;

    await diagnosisLogsAPI.create({
      prediction,
      confidence: predictionData.confidence,
      device_id: iotData.device_id || "ESP32-01",
      temperature: iotData.temperature,
      humidity: iotData.humidity
    });
    await fetchDiagnosisLogs();
  };

  // --- Helper: Fill Inputs from IoT ---
  const syncWithSensors = () => {
    if (iotData.temperature !== null) setTemperature(iotData.temperature);
    if (iotData.humidity !== null) setHumidity(iotData.humidity);
  };

  const previewImage = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;
    if (latestPreviewUrlRef.current) {
      URL.revokeObjectURL(latestPreviewUrlRef.current);
      latestPreviewUrlRef.current = null;
    }
    setFile(selectedFile);
    setContextInfo([]);
    setDiagnosisText("Ready for analysis.");
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(selectedFile);
  };

  const generateContextBoxes = (temp, hum) => {
    const messages = [];
    if (!isNaN(temp)) {
      if (temp >= 41) messages.push({ type: "danger", text: `High Body Temp (${temp}°C) indicates severe fever.` });
      else if (temp >= 40) messages.push({ type: "warning", text: `Elevated Body Temp (${temp}°C) may indicate infection.` });
      else messages.push({ type: "normal", text: `Normal Body Temp (${temp}°C).` });
    }
    if (!isNaN(hum)) {
      if (hum >= 75) messages.push({ type: "danger", text: `High Humidity (${hum}%) favors disease vectors.` });
      else if (hum >= 65) messages.push({ type: "warning", text: `Moderate Humidity (${hum}%) increases risk.` });
      else messages.push({ type: "normal", text: `Normal Humidity (${hum}%).` });
    }
    setContextInfo(messages);
  };

  const setObjectPreview = (blob) => {
    if (latestPreviewUrlRef.current) {
      URL.revokeObjectURL(latestPreviewUrlRef.current);
    }

    const objectUrl = URL.createObjectURL(blob);
    latestPreviewUrlRef.current = objectUrl;
    setPreview(objectUrl);
  };

  const runPrediction = async (imageFile, options = {}) => {
    setIsLoading(true);
    setDiagnosisText(options.loadingText || "Analyzing image...");
    setContextInfo([]);

    const formData = new FormData();
    formData.append("file", imageFile);

    try {
      const response = await fetch("http://127.0.0.1:5001/predict", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();

      if (data.error) {
        setDiagnosisText(data.error);
      } else if (data.prediction) {
        setDiagnosisText(`Prediction: ${data.prediction} (${data.confidence}% confidence)`);
        await saveLumpyDiagnosisLog(data);
      } else {
        setDiagnosisText("No visible cattle skin disease detected.");
      }
      generateContextBoxes(parseFloat(temperatureRef.current), parseFloat(humidityRef.current));
    } catch {
      setDiagnosisText("Server error during prediction.");
      if (options.isAutoCapture) {
        setCameraStatus("Prediction failed. Retrying on next capture...");
      }
    } finally {
      setIsLoading(false);
    }
  };
  runPredictionRef.current = runPrediction;

  const uploadImage = async () => {
    if (!file) {
      alert("Please upload an image first.");
      return;
    }
    await runPrediction(file);
  };

  useEffect(() => {
    let intervalId;
    let stopped = false;
    const controller = new AbortController();

    const captureAndPredict = async () => {
      if (captureInProgressRef.current) return;

      captureInProgressRef.current = true;

      try {
        setCameraStatus("Capturing from ESP32 camera...");
        const captureResponse = await fetch("http://127.0.0.1:5001/capture-esp32", {
          signal: controller.signal,
          cache: "no-store",
        });

        if (!captureResponse.ok) {
          let message = "Camera Offline";
          try {
            const errorData = await captureResponse.json();
            message = errorData.error || message;
          } catch {
            // Keep the generic camera error when the backend cannot return JSON.
          }
          throw new Error(message);
        }

        const imageBlob = await captureResponse.blob();
        if (!imageBlob.type.startsWith("image/")) {
          throw new Error("Camera Offline");
        }

        if (stopped) return;

        setObjectPreview(imageBlob);
        const capturedFile = new File([imageBlob], `esp32-capture-${Date.now()}.jpg`, {
          type: imageBlob.type || "image/jpeg",
        });

        setFile(capturedFile);
        setCameraStatus("Camera Online");
        await runPredictionRef.current(capturedFile, {
          isAutoCapture: true,
          loadingText: "Analyzing live ESP32 image...",
        });
      } catch (error) {
        if (error.name !== "AbortError") {
          setCameraStatus("Camera Offline");
          setDiagnosisText(error.message || "Camera Offline");
        }
      } finally {
        captureInProgressRef.current = false;
      }
    };

    captureAndPredict();
    intervalId = setInterval(captureAndPredict, 5000);

    return () => {
      stopped = true;
      controller.abort();
      clearInterval(intervalId);
      captureInProgressRef.current = false;
      if (latestPreviewUrlRef.current) {
        URL.revokeObjectURL(latestPreviewUrlRef.current);
        latestPreviewUrlRef.current = null;
      }
    };
  }, []);

  // --- Chart Configuration (Updated for Light Theme) ---
  const chartData = {
    labels: historyData.slice(-15).map(d => d.Timestamp || d.Date || ""),
    datasets: [
      {
        label: 'Temperature (°C)',
        data: historyData.slice(-15).map(d => d.Temperature),
        borderColor: '#F97316', // orange-500
        backgroundColor: 'rgba(249, 115, 22, 0.1)',
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Humidity (%)',
        data: historyData.slice(-15).map(d => d.Humidity),
        borderColor: '#3B82F6', // blue-500
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#64748B', font: { family: 'inherit', weight: 'bold' } } },
      tooltip: { backgroundColor: '#1E293B', padding: 12, cornerRadius: 8 }
    },
    scales: {
      y: { grid: { color: '#F1F5F9' }, ticks: { color: '#94A3B8', font: { family: 'inherit' } }, border: { display: false } },
      x: { grid: { display: false }, ticks: { color: '#94A3B8', font: { family: 'inherit' }, maxRotation: 0 }, border: { display: false } },
    }
  };

  const formatLogDate = (value) => {
    if (!value) return "--";
    return new Date(value).toLocaleString([], {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const formatNumber = (value, digits = 1) => {
    if (value === null || value === undefined || value === "") return "--";
    const numeric = Number(value);
    return Number.isNaN(numeric) ? "--" : numeric.toFixed(digits);
  };

  const handleLogFilterChange = (field, value) => {
    const nextFilters = { ...logFilters, [field]: value };
    setLogFilters(nextFilters);
    fetchDiagnosisLogs(nextFilters);
  };

  const filteredHistory = historyData.filter(item => {
    if (!dateFilter) return true;
    const itemDate = item.Timestamp || item.Date || "";
    return itemDate.includes(dateFilter);
  });

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-5 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] gap-3">
        <div className="flex items-center gap-4">
           <div className="w-12 h-12 rounded-xl bg-emerald-100/50 flex items-center justify-center text-emerald-500 border border-emerald-100 shrink-0">
            <ShieldAlert size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Cattle Diagnostic AI</h2>
            <p className="text-slate-500 font-medium text-sm">Smart Skin Disease Analysis & Environmental Context</p>
          </div>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => navigate("/advanced-diagnosis")}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-500 text-white rounded-xl font-bold text-sm hover:bg-blue-600 active:scale-95 transition-all shadow-lg shadow-blue-500/25 whitespace-nowrap"
          >
            Advanced Diagnosis
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* TOP GRID: Upload & Results Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Left Column (Spans 2): Upload & Inputs */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 border border-slate-200">
              <UploadCloud size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800 leading-tight">Image Upload</h3>
              <p className="text-xs text-slate-400 font-medium">{cameraStatus} · manual upload remains available</p>
            </div>
          </div>

          <label className={`relative flex flex-col items-center justify-center border-2 border-dashed rounded-2xl h-64 cursor-pointer transition-all overflow-hidden bg-slate-50 ${preview ? 'border-transparent' : 'border-slate-300 hover:border-emerald-400 hover:bg-emerald-50/50'}`}>
            <input type="file" accept="image/*" hidden onChange={previewImage} />
            {preview ? (
              <img src={preview} alt="preview" className="absolute inset-0 w-full h-full object-cover" />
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

          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-slate-700">Environmental Context</h3>
              <button 
                onClick={syncWithSensors}
                className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-lg font-bold text-xs hover:border-emerald-300 hover:text-emerald-600 active:scale-95 transition-all shadow-sm"
              >
                <RefreshCw size={14} /> Sync Sensors
              </button>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Thermometer size={18} />
                </div>
                <input
                  type="number"
                  placeholder="Temp (°C)"
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-semibold text-slate-700 placeholder-slate-400 text-sm"
                />
              </div>
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Droplets size={18} />
                </div>
                <input
                  type="number"
                  placeholder="Humidity (%)"
                  value={humidity}
                  onChange={(e) => setHumidity(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-semibold text-slate-700 placeholder-slate-400 text-sm"
                />
              </div>
            </div>
          </div>

          <button 
            onClick={uploadImage} 
            disabled={isLoading}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3.5 px-4 rounded-xl transition-all shadow-lg shadow-emerald-500/25 active:scale-[0.98] disabled:opacity-70 disabled:active:scale-100 flex justify-center items-center gap-2 text-base"
          >
            {isLoading ? (
              <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Running Analysis...</>
            ) : "Run AI Diagnosis"}
          </button>
        </div>

        {/* Right Column: Diagnosis Results & Live Sensors */}
        <div className="flex flex-col gap-5">
          
          {/* AI Result Card */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-6 rounded-2xl text-white relative overflow-hidden shadow-[0_4px_20px_rgb(0,0,0,0.04)]">
             <div className="absolute -right-6 -top-6 w-32 h-32 bg-emerald-500/20 rounded-full blur-2xl" />
             <div className="flex items-center gap-2 mb-3 text-slate-400 font-semibold text-xs relative z-10">
                <BrainCircuit size={14} className="text-emerald-400" />
                AI Analysis Result
             </div>
             <div className="relative z-10">
               <h3 className={`text-xl font-black leading-tight ${diagnosisText.includes('Awaiting') ? 'text-slate-400' : 'text-white'}`}>
                 {diagnosisText}
               </h3>
             </div>
          </div>

          {/* Context Alerts */}
          {contextInfo.length > 0 && (
            <div className="bg-white p-5 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex flex-col gap-3">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Contextual Flags</p>
              {contextInfo.map((item, index) => {
                const isDanger = item.type === "danger";
                const isWarning = item.type === "warning";
                
                let colorClass = "bg-emerald-50/50 border-emerald-100 text-emerald-800";
                let dotClass = "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]";
                
                if (isDanger) {
                  colorClass = "bg-rose-50/50 border-rose-100 text-rose-800";
                  dotClass = "bg-rose-500 shadow-[0_0_8px_rgba(225,29,72,0.6)]";
                } else if (isWarning) {
                  colorClass = "bg-amber-50/50 border-amber-100 text-amber-800";
                  dotClass = "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]";
                }

                return (
                  <div key={index} className={`p-4 rounded-xl border transition-colors flex gap-3 ${colorClass}`}>
                     <div className="mt-1.5 shrink-0">
                        <div className={`w-2 h-2 rounded-full ${dotClass}`} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold leading-snug">{isDanger ? "Critical Alert" : isWarning ? "Warning" : "Normal Status"}</p>
                        <p className="text-xs font-medium mt-0.5 opacity-80">{item.text}</p>
                      </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Live Mini Stats */}
          <div className="bg-white p-5 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] mt-auto">
             <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                 <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Live Sensors</span>
              </div>
              <span className="text-[10px] font-black uppercase tracking-wide bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                {iotData.device_id || "ESP32-01"}
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-orange-50/50 rounded-xl p-3 border border-orange-100">
                <span className="flex items-center gap-1.5 text-orange-600 text-[10px] font-bold uppercase tracking-wider mb-1">
                  <Thermometer size={12}/> Temp
                </span>
                <span className="text-xl font-black text-slate-800">{iotData.temperature !== null ? iotData.temperature : "--"}<span className="text-sm text-slate-400 ml-0.5">°C</span></span>
              </div>
              <div className="bg-blue-50/50 rounded-xl p-3 border border-blue-100">
                <span className="flex items-center gap-1.5 text-blue-600 text-[10px] font-bold uppercase tracking-wider mb-1">
                  <Droplets size={12}/> Hum
                </span>
                <span className="text-xl font-black text-slate-800">{iotData.humidity !== null ? iotData.humidity : "--"}<span className="text-sm text-slate-400 ml-0.5">%</span></span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* BOTTOM GRID: History & Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        
        {/* Chart Panel */}
        <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)]">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-9 h-9 rounded-xl bg-violet-100/50 flex items-center justify-center text-violet-500 border border-violet-100">
              <LineChart size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800 leading-tight">Environment Trends</h3>
              <p className="text-xs text-slate-400 font-medium">Last 15 readings recorded</p>
            </div>
          </div>
          <div className="h-64 relative">
            <Line data={chartData} options={chartOptions} />
          </div>
        </div>

        {/* Table Panel */}
        <div className="bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col">
          <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-slate-100">
             <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 border border-slate-200">
                  <Calendar size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">Historical Logs</h3>
                  <p className="text-xs text-slate-400 font-medium">Recorded environmental data</p>
                </div>
              </div>
              <div className="relative">
                <input 
                  type="date" 
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)} 
                  className="pl-3 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all hover:bg-white"
                />
              </div>
          </div>
          
          <div className="overflow-auto flex-1 max-h-72">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-slate-50 z-10">
                <tr className="text-slate-400 text-xs font-black uppercase tracking-wider">
                  <th className="text-left py-3 px-6">Time / Date</th>
                  <th className="text-center py-3 px-4">Temp (°C)</th>
                  <th className="text-center py-3 px-4">Humidity (%)</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.length > 0 ? (
                  filteredHistory.map((row, idx) => (
                    <tr key={idx} className="border-t border-slate-50 hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-6 font-medium text-slate-600 text-xs">{row.Timestamp || row.Date}</td>
                      <td className="text-center py-2.5 px-4 font-bold text-sm text-slate-700">{row.Temperature}°</td>
                      <td className="text-center py-2.5 px-4 font-bold text-sm text-slate-700">{row.Humidity}%</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="py-8 text-center text-slate-400 font-medium text-sm">
                      No historical records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Prediction Logs */}
      <div className="bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-100/50 flex items-center justify-center text-rose-500 border border-rose-100">
              <ShieldAlert size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">Prediction Logs</h3>
              <p className="text-xs text-slate-400 font-medium">Lumpy AI diagnosis records saved to MongoDB</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="date"
              value={logFilters.start_date}
              onChange={(e) => handleLogFilterChange("start_date", e.target.value)}
              aria-label="Prediction log start date"
              className="pl-3 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 focus:outline-none focus:ring-4 focus:ring-rose-500/20 focus:border-rose-500 transition-all hover:bg-white"
            />
            <input
              type="date"
              value={logFilters.end_date}
              onChange={(e) => handleLogFilterChange("end_date", e.target.value)}
              aria-label="Prediction log end date"
              className="pl-3 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 focus:outline-none focus:ring-4 focus:ring-rose-500/20 focus:border-rose-500 transition-all hover:bg-white"
            />
          </div>
        </div>

        <div className="overflow-auto max-h-80">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-slate-50 z-10">
              <tr className="text-slate-400 text-xs font-black uppercase tracking-wider">
                <th className="text-left py-3 px-6">Time / Date</th>
                <th className="text-left py-3 px-4">Result</th>
                <th className="text-center py-3 px-4">Temp (°C)</th>
                <th className="text-center py-3 px-4">Humidity (%)</th>
                <th className="text-center py-3 px-4">Confidence</th>
              </tr>
            </thead>
            <tbody>
              {logsError ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-rose-500 font-medium text-sm">
                    {logsError}
                  </td>
                </tr>
              ) : diagnosisLogs.length > 0 ? (
                diagnosisLogs.map((row) => (
                  <tr key={row.id} className="border-t border-slate-50 hover:bg-rose-50/50 transition-colors">
                    <td className="py-2.5 px-6 font-medium text-slate-600 text-xs">{formatLogDate(row.created_at)}</td>
                    <td className="py-2.5 px-4 font-black text-xs uppercase text-rose-600">{row.prediction}</td>
                    <td className="text-center py-2.5 px-4 font-bold text-sm text-slate-700">{formatNumber(row.temperature)}°</td>
                    <td className="text-center py-2.5 px-4 font-bold text-sm text-slate-700">{formatNumber(row.humidity, 0)}%</td>
                    <td className="text-center py-2.5 px-4 font-black text-sm text-rose-600">{formatNumber(row.confidence, 2)}%</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-slate-400 font-medium text-sm">
                    No lumpy prediction logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
