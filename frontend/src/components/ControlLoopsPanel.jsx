import React from 'react';

const ControlLoopRow = ({ name, loop }) => {
  const isEnabled = loop?.enabled;
  const mode = loop?.mode || 'N/A';
  const statusColor = isEnabled ? 'text-green-400' : 'text-red-400';
  const statusText = isEnabled ? 'Enabled' : 'Disabled';

  return (
    <div className="flex justify-between items-center py-2 px-3 odd:bg-gray-700/50 even:bg-gray-800/50 rounded-md">
      <span className="font-semibold text-cyan-300">{name}</span>
      <div className="text-right">
        <span className={`font-bold ${statusColor}`}>{statusText}</span>
        <span className="text-sm text-gray-400 ml-2">({mode})</span>
      </div>
    </div>
  );
};

const ControlLoopsPanel = ({ loops }) => {
  const loopNames = Object.keys(loops || {});

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-4 text-gray-300">Control Loops</h2>
      <div className="space-y-2">
        {loopNames.length > 0 ? (
          loopNames.map(name => (
            <ControlLoopRow key={name} name={name} loop={loops[name]} />
          ))
        ) : (
          <p className="text-gray-400 text-center">No control loops data.</p>
        )}
      </div>
    </div>
  );
};

export default ControlLoopsPanel;
