import { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [emailContent, setEmailContent] = useState('');
  const [tone, setTone] = useState('');
  const [generatedReply, setGeneratedReply] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    setGeneratedReply('');
    try {
      const response = await axios.post(
        'http://localhost:8080/api/email/generate',
        {
          emailContent: emailContent,
          tone: tone,
        }
      );
      setGeneratedReply(
        typeof response.data === 'string'
          ? response.data
          : JSON.stringify(response.data)
      );
    } catch (err) {
      setError('Failed to generate email reply. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedReply);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setEmailContent('');
    setTone('');
    setGeneratedReply('');
    setError('');
  };

  return (
    <div className="app-root">
      {/* Background blobs */}
      <div className="bg-blob blob-1" />
      <div className="bg-blob blob-2" />
      <div className="bg-blob blob-3" />

      <div className="app-container">
        {/* Header */}
        <header className="app-header">
          <div className="header-icon">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 4H4C2.9 4 2 4.9 2 6V18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V6C22 4.9 21.1 4 20 4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M22 6L12 13L2 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="header-text">
            <h1 className="app-title">AI Email Assistant</h1>
            <p className="app-subtitle">Generate perfect email replies in seconds with Gemini AI</p>
          </div>
          <div className="header-badge">
            <span className="badge-dot" />
            Gemini Powered
          </div>
        </header>

        <div className="content-grid">
          {/* Input Panel */}
          <div className="panel panel-input">
            <div className="panel-header">
              <div className="panel-label">
                <span className="panel-number">01</span>
                <span>Original Email</span>
              </div>
            </div>

            <textarea
              id="email-content"
              className="email-textarea"
              placeholder="Paste the email you received here..."
              value={emailContent}
              onChange={(e) => setEmailContent(e.target.value)}
              rows={10}
            />

            <div className="char-count">{emailContent.length} characters</div>

            <div className="tone-section">
              <div className="panel-label" style={{ marginBottom: '12px' }}>
                <span className="panel-number">02</span>
                <span>Select Tone</span>
              </div>
              <div className="tone-grid">
                {[
                  { value: '', label: 'Auto', icon: '✨' },
                  { value: 'professional', label: 'Professional', icon: '💼' },
                  { value: 'casual', label: 'Casual', icon: '😊' },
                  { value: 'friendly', label: 'Friendly', icon: '🤝' },
                  { value: 'formal', label: 'Formal', icon: '📋' },
                  { value: 'concise', label: 'Concise', icon: '⚡' },
                ].map((t) => (
                  <button
                    key={t.value}
                    className={`tone-btn ${tone === t.value ? 'tone-active' : ''}`}
                    onClick={() => setTone(t.value)}
                  >
                    <span className="tone-icon">{t.icon}</span>
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="action-row">
              <button
                className="btn-secondary"
                onClick={handleClear}
                disabled={loading}
              >
                Clear
              </button>
              <button
                id="generate-btn"
                className="btn-primary"
                onClick={handleSubmit}
                disabled={!emailContent.trim() || loading}
              >
                {loading ? (
                  <span className="btn-loading">
                    <span className="spinner" />
                    Generating...
                  </span>
                ) : (
                  <span className="btn-content">
                    <svg viewBox="0 0 24 24" fill="none" width="18" height="18">
                      <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="currentColor"/>
                    </svg>
                    Generate Reply
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Output Panel */}
          <div className="panel panel-output">
            <div className="panel-header">
              <div className="panel-label">
                <span className="panel-number">03</span>
                <span>Generated Reply</span>
              </div>
              {generatedReply && (
                <button className="btn-copy" onClick={handleCopy} id="copy-btn">
                  {copied ? (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" width="16" height="16">
                        <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      Copied!
                    </>
                  ) : (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" width="16" height="16">
                        <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="2"/>
                        <path d="M5 15H4C2.9 15 2 14.1 2 13V4C2 2.9 2.9 2 4 2H13C14.1 2 15 2.9 15 4V5" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                      Copy
                    </>
                  )}
                </button>
              )}
            </div>

            {error && (
              <div className="error-alert">
                <svg viewBox="0 0 24 24" fill="none" width="18" height="18">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                  <path d="M12 8V12M12 16H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                {error}
              </div>
            )}

            {!generatedReply && !error && !loading && (
              <div className="output-placeholder">
                <div className="placeholder-icon">
                  <svg viewBox="0 0 24 24" fill="none" width="48" height="48">
                    <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <p>Your AI-generated reply will appear here</p>
                <p className="placeholder-hint">Paste an email and click Generate Reply to get started</p>
              </div>
            )}

            {loading && (
              <div className="loading-container">
                <div className="loading-dots">
                  <span /><span /><span />
                </div>
                <p className="loading-text">Crafting the perfect reply...</p>
              </div>
            )}

            {generatedReply && !loading && (
              <textarea
                id="generated-reply"
                className="email-textarea reply-textarea"
                value={generatedReply}
                readOnly
                rows={14}
              />
            )}
          </div>
        </div>

        {/* Footer */}
        <footer className="app-footer">
          <p>Powered by <strong>Google Gemini AI</strong> · Smart Email Assistant © 2025</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
