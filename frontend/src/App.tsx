import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

function App() {
  const [healthMessage, setHealthMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const checkHealth = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/health');
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      setHealthMessage(data.message);
    } catch (error) {
      console.error("Error fetching health:", error);
      setHealthMessage("Error connecting to backend");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section id="center" className="flex flex-col items-center gap-6 mt-20">
        <div className="flex gap-4">
          <a href="https://vite.dev" target="_blank">
            <img src={viteLogo} className="logo h-24 hover:drop-shadow-lg" alt="Vite logo" />
          </a>
          <a href="https://react.dev" target="_blank">
            <img src={reactLogo} className="logo h-24 hover:drop-shadow-lg" alt="React logo" />
          </a>
        </div>
        <h1 className="text-4xl font-bold">PikAI Project</h1>
        <p className="text-lg text-gray-500">React + FastAPI Integration Test</p>
        
        <div className="card mt-8 p-6 bg-gray-800 rounded-xl shadow-lg border border-gray-700 w-full max-w-md text-center">
          <button 
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors cursor-pointer"
            onClick={checkHealth}
            disabled={loading}
          >
            {loading ? 'Checking...' : 'Ping Backend API'}
          </button>
          
          {healthMessage && (
            <div className="mt-6 p-4 rounded-lg bg-gray-900 border border-gray-700">
              <p className="font-mono text-sm text-green-400">
                Response: {healthMessage}
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export default App
