import React from 'react';

function VideoPanel({ title, streamUrl, isOriginal, isActive, onClick }) {
  // Use a cache-busting technique conceptually, though streaming multipart updates itself.
  
  return (
    <div 
      className={`video-panel ${isActive ? 'active' : ''} ${isOriginal ? 'original' : ''}`}
      onClick={isOriginal ? undefined : onClick}
    >
      <h3>
        {title}
        {isActive && <span className="badge">Editing</span>}
        {isOriginal && <span className="badge" style={{background: '#475569'}}>Source</span>}
      </h3>
      <img src={streamUrl} alt={title} className="video-feed" />
    </div>
  );
}

export default VideoPanel;
