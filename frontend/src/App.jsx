import { useState, useEffect } from 'react';
import axios from 'axios';
import StatusPanel from './components/StatusPanel';
import ChatPanel from './components/ChatPanel';
import LogsPanel from './components/LogsPanel';
import ControlLoopsPanel from './components/ControlLoopsPanel';

const API_BASE_URL = 'http://localhost:8000';

function App() {
  const [status, setStatus] = useState({
    state: { PV: {}, SP: {} },
    control_loops: {},
    logs: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStatus = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/status`);
      setStatus(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to connect to the backend. Is it running?');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus(); // Fetch status immediately on mount
    const intervalId = setInterval(fetchStatus, 2000); // Then fetch every 2 seconds
    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans p-4">
      <header className="text-center mb-6">
        <h1 className="text-4xl font-bold text-cyan-400">Bioreactor LLM Control Agent</h1>
        <p className="text-gray-400">Powered by FastAPI & React</p>
      </header>

      {error && (
        <div className="bg-red-800 border border-red-600 text-white px-4 py-3 rounded-md text-center mb-4">
          <strong>Error:</strong> {error}
        </div>
      )}

      <main className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
        <div className="lg:col-span-2 space-y-6">
          <StatusPanel status={status.state} loading={loading} />
          <ChatPanel apiBaseUrl={API_BASE_URL} onNewLog={fetchStatus} />
        </div>

        <div className="lg:col-span-1 space-y-6">
          <LogsPanel logs={status.logs} />
          <ControlLoopsPanel loops={status.control_loops} />
        </div>
      </main>
    </div>
  );
}

export default App;
