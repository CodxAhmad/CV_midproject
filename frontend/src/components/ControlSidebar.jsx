import React from 'react';

function ControlSidebar({ panelName, config, onChange }) {
  if (!config) return <div className="sidebar"><div className="sidebar-header">Loading...</div></div>;

  const handleChange = (key, value) => {
    onChange({ [key]: value });
  };

  const handleOrderChange = (e) => {
    const order = e.target.value.split(', ');
    onChange({ pipeline_order: order });
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>{panelName === 'processed_1' ? "Panel 1 Controls" : "Panel 2 Controls"}</h2>
        <p>Adjust parameters to enhance video in real-time.</p>
        
        <div style={{marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <span style={{color: '#fff', fontSize: '0.9rem', fontWeight: 600}}>⚡ Auto Enhance</span>
          <label className="switch">
            <input 
              type="checkbox" 
              checked={config.auto_enhance} 
              onChange={e => handleChange('auto_enhance', e.target.checked)} 
            />
            <span className="slider"></span>
          </label>
        </div>
      </div>

      <div className="sidebar-content" style={{ opacity: config.auto_enhance ? 0.5 : 1, pointerEvents: config.auto_enhance ? 'none' : 'auto' }}>
        
        {/* Combined Effects Order */}
        <div className="control-group">
          <h4>🔄 Pipeline Order (Crucial)</h4>
          <div className="control-item">
            <label>Order of Operations</label>
            <select value={config.pipeline_order.join(', ')} onChange={handleOrderChange}>
              <option value="Noise, Sharpen, Contrast, Edge">Noise → Sharpen → Contrast → Edges</option>
              <option value="Contrast, Noise, Sharpen, Edge">Contrast → Noise → Sharpen → Edges</option>
              <option value="Edge, Noise, Sharpen, Contrast">Edge → Noise → Sharpen → Contrast</option>
            </select>
          </div>
        </div>

        {/* Noise Reduction */}
        <div className="control-group">
          <h4>🧹 Noise Reduction</h4>
          <div className="control-item">
            <label>Filter Type</label>
            <select value={config.noise_reduction_type} onChange={(e) => handleChange('noise_reduction_type', e.target.value)}>
              <option value="None">None</option>
              <option value="Gaussian Blur">Gaussian Blur</option>
              <option value="Median Filter">Median Filter</option>
              <option value="Bilateral Filter">Bilateral Filter</option>
            </select>
          </div>
          {config.noise_reduction_type !== "None" && (
            <>
              <div className="control-item">
                <div className="control-row">
                  <label>Kernel Size</label>
                  <span className="val-display">{config.noise_kernel_size}</span>
                </div>
                <input type="range" min="3" max="11" step="2" value={config.noise_kernel_size} onChange={e => handleChange('noise_kernel_size', parseInt(e.target.value))} />
              </div>
              <div className="control-item">
                <div className="control-row">
                  <label>Sigma / Intensity</label>
                  <span className="val-display">{config.noise_sigma}</span>
                </div>
                <input type="range" min="0" max="100" value={config.noise_sigma} onChange={e => handleChange('noise_sigma', parseInt(e.target.value))} />
              </div>
            </>
          )}
        </div>

        {/* Sharpening */}
        <div className="control-group">
          <h4>🔪 Sharpening</h4>
          <div className="control-item">
            <label>Sharpening Mode</label>
            <select value={config.sharpen_type} onChange={e => handleChange('sharpen_type', e.target.value)}>
              <option value="None">None</option>
              <option value="Basic Kernel Sharpening">Basic Kernel Sharpening</option>
              <option value="Unsharp Masking">Unsharp Masking</option>
            </select>
          </div>
          {config.sharpen_type !== 'None' && (
            <div className="control-item">
              <div className="control-row">
                <label>Strength</label>
                <span className="val-display">{config.sharpen_strength.toFixed(1)}</span>
              </div>
              <input type="range" min="0" max="5" step="0.1" value={config.sharpen_strength} onChange={e => handleChange('sharpen_strength', parseFloat(e.target.value))} />
            </div>
          )}
        </div>

        {/* Contrast */}
        <div className="control-group">
          <h4>💡 Contrast & Brightness</h4>
          <div className="control-item">
            <div className="control-row">
              <label>Brightness</label>
              <span className="val-display">{config.brightness}</span>
            </div>
            <input type="range" min="-100" max="100" value={config.brightness} onChange={e => handleChange('brightness', parseInt(e.target.value))} />
          </div>
          <div className="control-item">
            <div className="control-row">
              <label>Contrast Base</label>
              <span className="val-display">{config.contrast.toFixed(1)}</span>
            </div>
            <input type="range" min="0.5" max="3.0" step="0.1" value={config.contrast} onChange={e => handleChange('contrast', parseFloat(e.target.value))} />
          </div>
          <div className="control-item">
            <label>Enhancement Algorithm</label>
            <select value={config.contrast_type} onChange={e => handleChange('contrast_type', e.target.value)}>
              <option value="None">None</option>
              <option value="Histogram Equalization">Histogram Equalization</option>
              <option value="CLAHE">CLAHE</option>
            </select>
          </div>
          {config.contrast_type === 'CLAHE' && (
            <div className="control-item">
              <div className="control-row">
                <label>CLAHE Clip Limit</label>
                <span className="val-display">{config.clahe_clip.toFixed(1)}</span>
              </div>
              <input type="range" min="1" max="10" step="0.5" value={config.clahe_clip} onChange={e => handleChange('clahe_clip', parseFloat(e.target.value))} />
            </div>
          )}
        </div>

        {/* Edge Detection */}
        <div className="control-group">
          <h4>📐 Edge Detection</h4>
          <div className="control-item">
            <label>Method</label>
            <select value={config.edge_type} onChange={e => handleChange('edge_type', e.target.value)}>
              <option value="None">None</option>
              <option value="Canny">Canny</option>
              <option value="Sobel X">Sobel X</option>
              <option value="Sobel Y">Sobel Y</option>
              <option value="Sobel Both">Sobel Both</option>
            </select>
          </div>
          {config.edge_type === 'Canny' && (
            <>
              <div className="control-item">
                <div className="control-row">
                  <label>Threshold 1</label>
                  <span className="val-display">{config.edge_thresh1}</span>
                </div>
                <input type="range" min="0" max="255" value={config.edge_thresh1} onChange={e => handleChange('edge_thresh1', parseInt(e.target.value))} />
              </div>
              <div className="control-item">
                <div className="control-row">
                  <label>Threshold 2</label>
                  <span className="val-display">{config.edge_thresh2}</span>
                </div>
                <input type="range" min="0" max="255" value={config.edge_thresh2} onChange={e => handleChange('edge_thresh2', parseInt(e.target.value))} />
              </div>
            </>
          )}
          {config.edge_type !== 'None' && (
            <>
              <div className="control-item" style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
                <label>Edge Overlay Toggle</label>
                <label className="switch">
                  <input type="checkbox" checked={config.edge_overlay} onChange={e => handleChange('edge_overlay', e.target.checked)} />
                  <span className="slider"></span>
                </label>
              </div>
              {config.edge_overlay && (
                <div className="control-item">
                  <label>Overlay Color</label>
                  <select value={config.edge_color} onChange={e => handleChange('edge_color', e.target.value)}>
                    <option value="White">White</option>
                    <option value="Green">Green</option>
                    <option value="Red">Red</option>
                  </select>
                </div>
              )}
            </>
          )}
        </div>

        {/* Color Settings */}
        <div className="control-group">
          <h4>🎨 Color Adjustments</h4>
          <div className="control-item">
            <label>Color Mode</label>
            <select value={config.color_mode} onChange={e => handleChange('color_mode', e.target.value)}>
              <option value="RGB">RGB</option>
              <option value="Grayscale">Grayscale</option>
              <option value="HSV">HSV</option>
            </select>
          </div>
          <div className="control-item">
            <div className="control-row">
              <label>Saturation</label>
              <span className="val-display">{config.saturation.toFixed(1)}</span>
            </div>
            <input type="range" min="0" max="2" step="0.1" value={config.saturation} onChange={e => handleChange('saturation', parseFloat(e.target.value))} />
          </div>
          <div className="control-item">
            <div className="control-row">
              <label>Hue Shift</label>
              <span className="val-display">{config.hue_shift}</span>
            </div>
            <input type="range" min="-180" max="180" value={config.hue_shift} onChange={e => handleChange('hue_shift', parseInt(e.target.value))} />
          </div>
        </div>

      </div>
    </div>
  );
}

export default ControlSidebar;
