import React, { useRef, useEffect } from 'react';

const LogsPanel = ({ logs }) => {
  const logsEndRef = useRef(null);

  const scrollToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [logs]);

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-lg p-6 h-96 flex flex-col">
      <h2 className="text-2xl font-bold mb-4 text-gray-300">Event Logs</h2>
      <div className="flex-grow overflow-y-auto bg-gray-900/50 p-3 rounded-md">
        <ul className="space-y-1 text-sm font-mono">
          {logs.map((log, index) => (
            <li key={index} className="text-gray-400">
              <span className="text-cyan-400">{log.split(']')[0]}</span>]
              <span>{log.split(']').slice(1).join(']')}</span>
            </li>
          ))}
        </ul>
        <div ref={logsEndRef} />
      </div>
    </div>
  );
};

export default LogsPanel;
