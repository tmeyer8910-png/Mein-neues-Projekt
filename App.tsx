
import React, { useState, useEffect } from 'react';
import { 
  Battery, Download, RefreshCw, FileText, Activity, 
  LayoutDashboard, History, Settings, 
  ChevronRight, Trash2, Smartphone, HelpCircle, X,
  Monitor, Keyboard, MousePointer2, AlertTriangle, ShieldCheck,
  CloudLightning, Globe, Zap
} from 'lucide-react';
import FileUploader from './components/FileUploader';
import BatteryChart from './components/BatteryChart';
import { readData, exportToExcel } from './services/dataService';
import { BatteryDataPoint, AnalysisSummary } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history'>('dashboard');
  const [data, setData] = useState<BatteryDataPoint[]>([]);
  const [summary, setSummary] = useState<AnalysisSummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<AnalysisSummary[]>([]);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallHelp, setShowInstallHelp] = useState(false);

  const isLocalFile = window.location.protocol === 'file:';
  const isHttps = window.location.protocol === 'https:';
  const isVercel = window.location.hostname.includes('vercel.app');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'o') {
        e.preventDefault();
        const input = document.querySelector('input[type="file"]') as HTMLInputElement;
        input?.click();
      }
      if (e.ctrlKey && e.key === 's' && data.length > 0) {
        e.preventDefault();
        handleExport();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [data, summary]);

  useEffect(() => {
    const saved = localStorage.getItem('battery_history');
    if (saved) setHistory(JSON.parse(saved));

    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      console.log('PWA Install Prompt ready');
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const saveToHistory = (newSummary: AnalysisSummary) => {
    const updated = [newSummary, ...history].slice(0, 10);
    setHistory(updated);
    localStorage.setItem('battery_history', JSON.stringify(updated));
  };

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') setDeferredPrompt(null);
    } else {
      setShowInstallHelp(true);
    }
  };

  const handleFileSelect = async (file: File) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await readData(file);
      setData(result.data);
      setSummary(result.summary);
      saveToHistory(result.summary);
      setActiveTab('dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : "Fehler beim Laden.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = () => {
    if (data.length > 0 && summary) {
      exportToExcel(data, summary.fileName);
    }
  };

  return (
    <div className="flex h-screen bg-[#f3f3f3] text-[#1c1c1c] font-sans select-none">
      <aside className="w-64 bg-[#1a1a1a] text-white flex flex-col shrink-0 border-r border-white/5 shadow-2xl">
        <div className="p-6 flex items-center gap-3 border-b border-white/5 bg-black/10">
          <div className="bg-blue-600 p-1.5 rounded-md shadow-lg">
            <Battery className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-white font-bold text-sm tracking-tight">BatteryPro</h2>
            <p className="text-[10px] text-blue-400 font-bold uppercase tracking-widest flex items-center gap-1">
              {/* Fixed: Replaced CloudZap with CloudLightning */}
              {isVercel ? <CloudLightning size={10}/> : <Monitor size={10}/>}
              {isVercel ? 'Vercel Live' : 'Desktop v2.2'}
            </p>
          </div>
        </div>

        <nav className="flex-1 px-3 space-y-1 mt-4">
          <NavItem 
            icon={<LayoutDashboard size={18} />} 
            label="Analyse" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <NavItem 
            icon={<History size={18} />} 
            label="Letzte Tests" 
            active={activeTab === 'history'} 
            onClick={() => setActiveTab('history')} 
            count={history.length}
          />
          
          <div className="pt-8 pb-2 px-4 flex items-center justify-between">
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Windows Desktop</p>
          </div>
          
          <button 
            onClick={handleInstallClick}
            className={`w-full mx-0 rounded-md p-3 flex items-center gap-3 transition-all mb-2 group ${
              deferredPrompt 
              ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/40' 
              : 'border border-white/10 hover:bg-white/5 text-gray-400'
            }`}
          >
            {deferredPrompt ? <Zap size={18} className="animate-pulse" /> : <Monitor size={18} />}
            <span className="text-xs font-semibold">
              {deferredPrompt ? 'App Installieren' : 'Setup Guide'}
            </span>
          </button>

          <div className="mt-4 p-3 bg-white/5 rounded-md border border-white/5">
            <div className="flex justify-between items-center mb-2">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Shortcuts</p>
              <Keyboard size={12} className="text-gray-600" />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[10px]"><span className="text-gray-500">Datei laden</span><span className="text-blue-400 font-mono">Strg+O</span></div>
              <div className="flex justify-between text-[10px]"><span className="text-gray-500">Excel Export</span><span className="text-blue-400 font-mono">Strg+S</span></div>
            </div>
          </div>
        </nav>

        <div className="p-4 border-t border-white/5 bg-black/20 mt-auto">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isHttps ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-amber-500'}`}></div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">{isHttps ? 'Gesicherte Cloud' : 'Offline / Lokal'}</p>
            </div>
            {isVercel && <p className="text-[9px] text-blue-500 font-medium truncate">battery-pro.vercel.app</p>}
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Vercel & Desktop Setup Guide */}
        {showInstallHelp && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-8 bg-black/60 backdrop-blur-md transition-all">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full border border-gray-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="bg-[#f3f3f3] px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  {/* Fixed: Replaced CloudZap with CloudLightning */}
                  <CloudLightning size={18} className="text-blue-600" />
                  <span className="text-sm font-bold text-gray-800 uppercase tracking-tight">Vercel & Desktop Deployment</span>
                </div>
                <button onClick={() => setShowInstallHelp(false)} className="text-gray-400 hover:text-red-500 p-1 transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="p-8 overflow-y-auto max-h-[80vh]">
                {!isHttps && (
                  <div className="mb-8 p-5 bg-blue-50 border border-blue-200 rounded-lg flex gap-4 items-start">
                    <Globe className="text-blue-600 shrink-0" size={24} />
                    <div>
                      <h4 className="text-sm font-bold text-blue-900 mb-1">Warum Vercel nutzen?</h4>
                      <p className="text-xs text-blue-800 leading-relaxed">
                        Damit Windows diese Webseite als <b>echtes Programm</b> akzeptiert, muss sie über HTTPS erreichbar sein. 
                        Vercel erledigt das kostenlos für Sie. Sobald die App dort liegt, erscheint oben rechts im Browser ein <b>Installations-Icon</b>.
                      </p>
                    </div>
                  </div>
                )}

                <h3 className="text-lg font-bold text-gray-900 mb-6">Schritte zur Windows-Desktop-App:</h3>
                
                <div className="space-y-4 text-left">
                  <div className="flex gap-4 p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="bg-gray-900 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0">1</div>
                    <p className="text-xs text-gray-700">Laden Sie diesen Code in ein <b>GitHub Repository</b> hoch.</p>
                  </div>
                  <div className="flex gap-4 p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="bg-gray-900 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0">2</div>
                    <p className="text-xs text-gray-700">Verknüpfen Sie das Repo mit <b>Vercel</b>. Es wird automatisch als statische Seite erkannt.</p>
                  </div>
                  <div className="flex gap-4 p-4 border border-blue-100 bg-blue-50/30 rounded-lg">
                    <div className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0">3</div>
                    <p className="text-xs text-gray-700 font-medium">Öffnen Sie die Vercel-URL. Klicken Sie auf den <b>"Installieren"</b> Button in der Sidebar oder in der Browser-Leiste.</p>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-100 flex justify-between items-center">
                  <p className="text-[10px] text-gray-400 font-bold uppercase">BatteryPro Deployment Tool</p>
                  <button 
                    onClick={() => setShowInstallHelp(false)}
                    className="bg-blue-600 text-white font-bold px-8 py-2.5 rounded-md hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
                  >
                    Verstanden
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <header className="h-12 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0 z-10">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Projekt</span>
            <ChevronRight size={12} className="text-gray-300" />
            <span className="text-xs font-bold text-gray-700 truncate max-w-[300px]">
              {summary ? summary.fileName : 'Neues Analyseblatt'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {data.length > 0 && (
              <>
                <button 
                  onClick={() => {setData([]); setSummary(null);}}
                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-all"
                  title="Zurücksetzen"
                >
                  <RefreshCw size={16} />
                </button>
                <button 
                  onClick={handleExport}
                  className="flex items-center gap-2 px-3 py-1.5 bg-[#0078d4] text-white text-[11px] font-semibold rounded hover:bg-[#106ebe] transition-all shadow-sm"
                >
                  <Download size={14} />
                  EXPORT (STRG+S)
                </button>
              </>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 bg-[#f9f9f9]">
          {activeTab === 'dashboard' ? (
            data.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center">
                <div className="bg-white p-12 rounded-xl shadow-xl border border-gray-200 flex flex-col items-center text-center max-w-lg">
                  <div className="bg-blue-50 p-6 rounded-full mb-6">
                    <Activity className="w-12 h-12 text-blue-600 animate-pulse" />
                  </div>
                  <h1 className="text-2xl font-black text-gray-900 mb-3 tracking-tight">Batterietest Analyzer</h1>
                  <p className="text-gray-500 text-sm mb-8 leading-relaxed">
                    Ziehen Sie Ihre <b>CSV- oder Excel-Datei</b> hierher. 
                    Ihre Daten werden sicher und lokal verarbeitet.
                  </p>
                  <FileUploader onFileSelect={handleFileSelect} isLoading={isLoading} error={error} />
                  <div className="mt-8 flex gap-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    <div className="flex items-center gap-2"><MousePointer2 size={12}/> Drag & Drop</div>
                    <div className="flex items-center gap-2"><Globe size={12}/> {isHttps ? 'Cloud Sicher' : 'Lokal'}</div>
                    <div className="flex items-center gap-2"><Keyboard size={12}/> Windows Shortcuts</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="max-w-6xl mx-auto space-y-6 animate-in slide-in-from-bottom-2 duration-300">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <DesktopStatCard label="Spannung Max" value={`${summary?.maxVoltage} mV`} color="blue" />
                  <DesktopStatCard label="Spannung Min" value={`${summary?.minVoltage} mV`} color="red" />
                  <DesktopStatCard label="Kapazität" value={`${summary?.maxCapacity} mAh`} color="green" />
                  <DesktopStatCard label="Punkte" value={summary?.totalPoints.toLocaleString() || 0} color="slate" />
                </div>
                <BatteryChart data={data} />
              </div>
            )
          ) : (
            <div className="max-w-4xl mx-auto py-10">
              <div className="text-center py-20 bg-white rounded-lg border border-gray-100 border-dashed">
                <History size={48} className="mx-auto text-gray-200 mb-4" />
                <p className="text-gray-400 text-sm font-medium">Kein lokaler Verlauf gefunden.</p>
              </div>
            </div>
          )}
        </div>

        <footer className="h-8 bg-[#f3f3f3] border-t border-gray-200 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">Battery Utility Desktop v2.2</span>
          </div>
          <div className="flex items-center gap-3">
             <div className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">
              {isVercel ? 'Deployed on Vercel Edge' : 'Local Sandbox Mode'}
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
};

const NavItem = ({ icon, label, active, onClick, count }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void, count?: number }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md transition-all duration-100 ${
      active ? 'bg-blue-600 text-white font-semibold shadow-md' : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
    }`}
  >
    <div className="flex items-center gap-3">
      {icon}
      <span className="text-xs tracking-tight">{label}</span>
    </div>
    {count !== undefined && count > 0 && (
      <span className={`text-[10px] font-black px-1.5 py-0.5 rounded ${active ? 'bg-blue-500 text-white' : 'bg-white/5 text-gray-500'}`}>
        {count}
      </span>
    )}
  </button>
);

const DesktopStatCard = ({ label, value, color }: { label: string, value: string | number, color: string }) => {
  const colorMap: any = { blue: 'bg-blue-500', red: 'bg-red-500', green: 'bg-green-600', slate: 'bg-gray-600' };
  return (
    <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200 flex flex-col hover:border-blue-200 transition-colors">
      <div className={`w-6 h-1 mb-2 rounded-full ${colorMap[color]}`}></div>
      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-xl font-black text-gray-900 tracking-tight">{value}</p>
    </div>
  );
};

export default App;
