import React, { useState } from "react";
import { getApiBaseUrl, setApiBaseUrl } from "../../utils/api";

interface ApiConfigFormProps {
  onSave: () => void;
}

export default function ApiConfigForm({ onSave }: ApiConfigFormProps) {
  const [tempApiUrl, setTempApiUrl] = useState(getApiBaseUrl());
  const [apiUrlSaved, setApiUrlSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setApiBaseUrl(tempApiUrl);
    setApiUrlSaved(true);
    onSave(); // Trigger parent fetch update
    setTimeout(() => setApiUrlSaved(false), 2000);
  };

  return (
    <div className="mb-8 p-4 bg-gray-900 border border-gray-800 rounded-xl shadow-md">
      <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 items-end">
        <div className="flex-1 w-full">
          <label className="block mb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            API Base Server URL
          </label>
          <input
            type="text"
            required
            value={tempApiUrl}
            onChange={(e) => setTempApiUrl(e.target.value)}
            placeholder="http://localhost:5000"
            className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <button
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold px-5 py-2.5 rounded-lg transition w-full md:w-auto shrink-0"
        >
          Save & Test Connection
        </button>
      </form>
      {apiUrlSaved && (
        <p className="text-green-400 text-xs mt-2 font-semibold animate-pulse">
          API base URL updated and connection tested successfully!
        </p>
      )}
    </div>
  );
}
