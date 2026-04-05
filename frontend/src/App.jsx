import React, { useState, useEffect } from 'react';
import VideoPanel from './components/VideoPanel.jsx';
import ControlSidebar from './components/ControlSidebar.jsx';

const API_URL = 'http://localhost:8000';

function App() {
  const [activePanel, setActivePanel] = useState('processed_1');
  const [configs, setConfigs] = useState({
    processed_1: null,
    processed_2: null
  });

  // Fetch initial config for panels
  useEffect(() => {
    ['processed_1', 'processed_2'].forEach(panel => {
      fetch(`${API_URL}/config/${panel}`)
        .then(res => res.json())
        .then(data => {
          setConfigs(prev => ({ ...prev, [panel]: data }));
        })
        .catch(err => console.error(`Could not fetch config for ${panel}`, err));
    });
  }, []);

  const updateConfig = (newSettings) => {
    const activeConfig = configs[activePanel];
    if (!activeConfig) return;

    const updated = { ...activeConfig, ...newSettings };
    
    // Update local state smoothly
    setConfigs(prev => ({ ...prev, [activePanel]: updated }));

    // Send to backend
    fetch(`${API_URL}/config/${activePanel}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSettings)
    }).catch(err => console.error("Error updating config", err));
  };

  return (
    <div className="dashboard">
      <div className="video-container">
        <header>
          <h1>Intelligent Video Enhancement</h1>
          <p>Real-time Computer Vision Pipeline Dashboard</p>
        </header>
        
        <div className="video-grid">
          <VideoPanel 
            title="Original Input" 
            streamUrl={`${API_URL}/video_feed/original`} 
            isOriginal={true} 
          />
          <VideoPanel 
            title="Output Panel 1" 
            streamUrl={`${API_URL}/video_feed/processed_1`} 
            isActive={activePanel === 'processed_1'}
            onClick={() => setActivePanel('processed_1')}
          />
          <VideoPanel 
            title="Output Panel 2" 
            streamUrl={`${API_URL}/video_feed/processed_2`} 
            isActive={activePanel === 'processed_2'}
            onClick={() => setActivePanel('processed_2')}
          />
        </div>
      </div>

      <ControlSidebar 
        panelName={activePanel} 
        config={configs[activePanel]} 
        onChange={updateConfig} 
      />
    </div>
  );
}

export default App;
