import React, { useState } from 'react';
import './App.css';

export default function MinuteMind() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('audio/')) {
      setSelectedFile(file);
    } else {
      alert('Please select a valid audio file.');
    }
  };

  const handleGetSummary = async () => {
    setIsLoading(true);
    try {
      // Fetch the summary.txt file from the public folder
      const response = await fetch('/summary.txt');
      if (!response.ok) {
        throw new Error('File not found');
      }
      const summaryText = await response.text();
      setSummary(summaryText);
    } catch (error) {
      console.error('Error reading summary file:', error);
      setSummary('Error: Could not load summary.txt file. Please ensure the file exists in the public folder.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app">
      {/* Header */}
      <div className="header">
        <div className="container">
          <h1 className="title">MinuteMind</h1>
          <p className="subtitle">AI-Powered Speech Transcription & Summary</p>
        </div>
      </div>

      <div className="main-container">
        {/* Audio File Upload Section */}
        <div className="section">
          <h2 className="section-title">
            🎵 Upload Audio File
          </h2>
          
          <div className="upload-area">
            <input
              type="file"
              accept="audio/*"
              onChange={handleFileSelect}
              className="file-input"
              id="audio-upload"
            />
            <label htmlFor="audio-upload" className="upload-label">
              <span className="upload-icon">📤</span>
              <div>
                <p className="upload-text">
                  {selectedFile ? selectedFile.name : 'Choose an audio file'}
                </p>
                <p className="upload-subtext">
                  Supports MP3, WAV, M4A and other audio formats
                </p>
              </div>
            </label>
          </div>

          {selectedFile && (
            <div className="file-info">
              <p className="file-name">
                <strong>Selected:</strong> {selectedFile.name}
              </p>
              <p className="file-size">
                Size: {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          )}
        </div>

        {/* Get Summary Section */}
        <div className="section">
          <h2 className="section-title">
            📄 Get Summary
          </h2>
          
          <button
            onClick={handleGetSummary}
            disabled={isLoading}
            className="summary-button"
          >
            {isLoading ? (
              <>
                <div className="spinner"></div>
                Loading Summary...
              </>
            ) : (
              <>
                📥 Load Summary
              </>
            )}
          </button>

          {/* Summary Display */}
          {summary && (
            <div className="summary-section">
              <h3 className="summary-title">Summary:</h3>
              <div className="summary-content">
                <pre className="summary-text">{summary}</pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}