import React, { useState } from 'react';
import { useTwinState } from '../hooks/useTwinState';
import { 
  Search, 
  Download, 
  ChevronLeft,
  ChevronRight,
  Filter
} from 'lucide-react';


export const History: React.FC = () => {
  const { history, exportHistoryCSV } = useTwinState();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterLevel, setFilterLevel] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;

  // Filter logs based on queries and levels
  const filteredLogs = history.filter((log) => {
    const matchesSearch = 
      log.prediction.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.temperature.toString().includes(searchQuery) ||
      log.machineState.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesLevel = 
      filterLevel === 'all' || 
      log.alertLevel === filterLevel;

    return matchesSearch && matchesLevel;
  });

  // Paginate filtered results
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedLogs = filteredLogs.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const getAlertRowColor = (level: string) => {
    switch (level) {
      case 'critical': return 'bg-brand-critical/5 hover:bg-brand-critical/10';
      case 'warning': return 'bg-brand-warning/5 hover:bg-brand-warning/10';
      default: return 'hover:bg-slate-800/20';
    }
  };

  const getAlertBadge = (level: string) => {
    switch (level) {
      case 'critical': return 'bg-brand-critical/10 text-brand-critical border border-brand-critical/20';
      case 'warning': return 'bg-brand-warning/10 text-brand-warning border border-brand-warning/20';
      default: return 'bg-brand-healthy/10 text-brand-healthy border border-brand-healthy/20';
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-brand-bg relative industrial-grid-subtle">
      
      {/* HEADER WITH SEARCH BAR AND EXPORT BUTTON */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-3 md:space-y-0 pb-2">
        <div>
          <h2 className="text-sm font-mono font-bold tracking-wider text-brand-primary uppercase glow-text-primary">Twin Telemetry History</h2>
          <p className="text-xs text-slate-400 font-mono">Detailed records of ESP32 edge sensory feedback and AI classifier outputs</p>
        </div>
        <button 
          onClick={exportHistoryCSV}
          className="flex items-center justify-center space-x-2 px-4 py-2 bg-brand-primary/10 hover:bg-brand-primary/20 border border-brand-primary/30 rounded text-xs font-mono text-brand-primary transition-all self-start md:self-auto"
        >
          <Download className="w-4 h-4" />
          <span>EXPORT AS CSV DATABASE</span>
        </button>
      </div>

      {/* FILTER CONTROL PANEL */}
      <div className="glass-panel p-4 rounded-xl flex flex-col md:flex-row md:items-center gap-4">
        
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Search logs by prediction keyword, temperature, or machine state..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            className="w-full pl-9 pr-4 py-2 bg-slate-950/60 border border-slate-800 text-slate-200 placeholder-slate-500 text-xs font-mono rounded-lg focus:outline-none focus:border-brand-primary/50 transition-colors"
          />
        </div>

        {/* Level Filters */}
        <div className="flex items-center space-x-2.5 font-mono text-xs">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-slate-400">Severity:</span>
          <select 
            value={filterLevel}
            onChange={(e) => { setFilterLevel(e.target.value); setCurrentPage(1); }}
            className="px-3 py-2 bg-slate-950/60 border border-slate-800 text-slate-300 rounded-lg focus:outline-none focus:border-brand-primary/50"
          >
            <option value="all">ALL DIAGNOSTICS</option>
            <option value="healthy">NOMINAL OPERATION</option>
            <option value="warning">THERMAL WARNINGS</option>
            <option value="critical">CRITICAL SHUTDOWNS</option>
          </select>
        </div>

      </div>

      {/* MAIN LOGS GRID DATA TABLE */}
      <div className="glass-panel rounded-xl overflow-hidden border border-brand-primary/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold bg-slate-900/40">
                <th className="py-3 px-5">Timestamp</th>
                <th className="py-3 px-5 text-center">Core Temperature</th>
                <th className="py-3 px-5">Diagnostic Output</th>
                <th className="py-3 px-5 text-center">Model Confidence</th>
                <th className="py-3 px-5">State</th>
                <th className="py-3 px-5">Mitigation Action Taken</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40 text-slate-300">
              {paginatedLogs.length > 0 ? (
                paginatedLogs.map((log) => (
                  <tr 
                    key={log.id} 
                    className={`transition-all ${getAlertRowColor(log.alertLevel)}`}
                  >
                    <td className="py-3.5 px-5 text-slate-500 text-[11px]">
                      {new Date(log.timestamp).toISOString().replace('T', ' ').slice(0, 19)}
                    </td>
                    <td className="py-3.5 px-5 text-center font-bold text-slate-200">
                      {log.temperature} °C
                    </td>
                    <td className="py-3.5 px-5">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold mr-2 uppercase ${getAlertBadge(log.alertLevel)}`}>
                        {log.alertLevel === 'healthy' ? 'Normal' : log.alertLevel}
                      </span>
                      <span className="font-semibold text-slate-200">{log.prediction}</span>
                    </td>
                    <td className="py-3.5 px-5 text-center text-brand-primary font-bold">
                      {log.confidence} %
                    </td>
                    <td className="py-3.5 px-5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.machineState === 'Running' ? 'bg-brand-healthy/10 text-brand-healthy' : log.machineState === 'Idle' ? 'bg-brand-warning/10 text-brand-warning' : 'bg-brand-critical/10 text-brand-critical'
                      }`}>
                        {log.machineState.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-slate-400 leading-normal text-[11px]">
                      {log.action}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-slate-500 text-xs">
                    NO COMPATIBLE TELEMETRY RECORDS FOUND FOR GIVEN QUERY.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* TABULAR PAGINATION FOOTER */}
        <div className="px-5 py-3 border-t border-slate-800/60 bg-brand-bg/30 flex justify-between items-center text-xs font-mono text-slate-500">
          <span>
            Displaying logs {Math.min(startIndex + 1, filteredLogs.length)} - {Math.min(startIndex + itemsPerPage, filteredLogs.length)} of {filteredLogs.length} total logs
          </span>
          <div className="flex items-center space-x-2.5">
            <button 
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-1.5 bg-slate-900 border border-slate-850 text-slate-400 hover:text-slate-200 rounded disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-slate-300">Page {currentPage} of {totalPages}</span>
            <button 
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-1.5 bg-slate-900 border border-slate-850 text-slate-400 hover:text-slate-200 rounded disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
export default History;
