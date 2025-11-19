import React from 'react';

const ParameterRow = ({ name, pv, sp }) => {
  const formatValue = (value) => (value !== undefined && value !== null ? value.toFixed(2) : 'N/A');

  const pvValue = formatValue(pv);
  const spValue = formatValue(sp);

  return (
    <div className="grid grid-cols-3 items-center gap-4 py-2 px-4 odd:bg-gray-800/50 even:bg-gray-700/50 rounded-md">
      <span className="font-semibold text-cyan-300">{name}</span>
      <span className="text-right font-mono text-2xl text-white">{pvValue}</span>
      <span className="text-right font-mono text-lg text-gray-400">{spValue}</span>
    </div>
  );
};


const StatusPanel = ({ status, loading }) => {
  const { PV, SP } = status;

  if (loading) {
    return (
        <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-300">System Status</h2>
            <div className="text-center text-gray-400">Loading status...</div>
        </div>
    )
  }

  const parameters = Object.keys(PV).sort();

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-300">System Status</h2>
        <div className="flex items-center space-x-2">
            <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            <span className="text-green-400">Live</span>
        </div>
      </div>

      <div className="grid grid-cols-3 items-center gap-4 py-2 px-4 text-sm font-bold text-gray-400 border-b border-gray-600">
        <span>Parameter</span>
        <span className="text-right">Process Value (PV)</span>
        <span className="text-right">Setpoint (SP)</span>
      </div>

      <div className="space-y-2 mt-2">
        {parameters.map(param => (
          <ParameterRow key={param} name={param} pv={PV[param]} sp={SP[param]} />
        ))}
      </div>
    </div>
  );
};

export default StatusPanel;
