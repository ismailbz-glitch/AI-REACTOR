import React, { useState } from 'react';
import axios from 'axios';

const ChatPanel = ({ apiBaseUrl, onNewLog }) => {
  const [prompt, setPrompt] = useState('');
  const [plan, setPlan] = useState(null);
  const [executionResult, setExecutionResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGeneratePlan = async () => {
    if (!prompt) return;
    setIsLoading(true);
    setError('');
    setPlan(null);
    setExecutionResult(null);

    try {
      const response = await axios.post(`${apiBaseUrl}/llm/plan`, { prompt });
      setPlan(response.data);
      onNewLog(); // Refresh logs
    } catch (err) {
      setError('Failed to generate plan. See console for details.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExecutePlan = async () => {
    if (!plan) return;
    setIsLoading(true);
    setError('');
    setExecutionResult(null);

    try {
      const response = await axios.post(`${apiBaseUrl}/execute_plan`, plan);
      setExecutionResult(response.data);
      onNewLog(); // Refresh logs
    } catch (err) {
      setError('Failed to execute plan. See console for details.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-4 text-gray-300">Agent Interaction</h2>

      {/* Input */}
      <div className="flex space-x-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., 'Slowly increase DO to 40%'"
          className="flex-grow bg-gray-700 border border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          disabled={isLoading}
        />
        <button
          onClick={handleGeneratePlan}
          className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-4 rounded-md disabled:bg-gray-600"
          disabled={isLoading || !prompt}
        >
          {isLoading ? 'Generating...' : 'Generate Plan'}
        </button>
      </div>

      {error && <p className="text-red-400 mt-2">{error}</p>}

      {/* Plan Display */}
      {plan && (
        <div className="mt-6">
          <h3 className="text-xl font-semibold text-gray-400">Generated Plan:</h3>
          <p className="text-sm text-gray-500 italic mb-2">Note: {plan.note}</p>
          <pre className="bg-gray-900 p-4 rounded-md text-sm whitespace-pre-wrap font-mono">
            {JSON.stringify(plan.steps, null, 2)}
          </pre>
          <button
            onClick={handleExecutePlan}
            className="mt-4 bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-md w-full disabled:bg-gray-600"
            disabled={isLoading}
          >
            {isLoading ? 'Executing...' : 'Execute Plan'}
          </button>
        </div>
      )}

      {/* Execution Result */}
      {executionResult && (
        <div className="mt-6">
          <h3 className="text-xl font-semibold text-gray-400">Execution Result:</h3>
          <p className={`font-bold ${executionResult.status.includes('success') ? 'text-green-400' : 'text-red-400'}`}>
            {executionResult.status}
          </p>
          <pre className="bg-gray-900 p-4 rounded-md text-sm whitespace-pre-wrap font-mono mt-2">
            {JSON.stringify(executionResult.results, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default ChatPanel;
