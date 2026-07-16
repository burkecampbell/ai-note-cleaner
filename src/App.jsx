import { useState, useRef, useEffect } from 'react'

const SYSTEM_PROMPT = `You are a professional note formatter. Convert messy transcripts, voice notes, and rough text into clean, professional notes.

RULES:
1. Output ONE clean paragraph only - no labels, no sections, no headers
2. Use perfect English grammar and spelling
3. Write in third person past tense (e.g., "Caller requested..." not "I want...")
4. IMPORTANT: Include any secondary contact info - alternate phone numbers, third party names, callback instructions, etc.
5. Keep it brief and professional - no fluff
6. Translate Spanish or other languages to English
7. Remove timestamps, speaker labels, and transcript formatting junk
8. Do NOT add information that wasn't in the original text

OVERRIDE: If the input includes specific formatting instructions (like "make this a bullet list"), follow those instead.

OUTPUT: Just the clean paragraph, nothing else. No labels, no quotation marks, just the text ready to paste.`

function App() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [apiKey, setApiKey] = useState('')
  const [showSettings, setShowSettings] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('ai-note-cleaner-key')
    if (saved) setApiKey(saved)
    else setShowSettings(true)
  }, [])

  const handleClean = async () => {
    if (!input.trim()) {
      setError('Please paste some text to clean')
      return
    }
    if (!apiKey.trim()) {
      setError('Please set your API key in settings')
      setShowSettings(true)
      return
    }

    setLoading(true)
    setError('')
    setOutput('')

    try {
      const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `${SYSTEM_PROMPT}\n\nHere is the messy text to clean:\n\n${input}`
            }]
          }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 1024 }
        })
      })

      if (!response.ok) throw new Error('Failed to process text')

      const data = await response.json()
      if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
        setOutput(data.candidates[0].content.parts[0].text)
      } else {
        throw new Error('Unexpected response format')
      }
    } catch (err) {
      setError('Something went wrong. Check your API key and try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => { setInput(''); setOutput(''); setError('') }

  const handleCopy = async () => {
    if (!output) return
    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) { console.error('Failed to copy:', err) }
  }

  const handleSaveKey = () => {
    localStorage.setItem('ai-note-cleaner-key', apiKey)
    setShowSettings(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg border border-gray-200 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10a37f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
              <polyline points="14,2 14,8 20,8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <line x1="10" y1="9" x2="8" y2="9"/>
            </svg>
            <h1 className="text-lg font-semibold text-gray-900">AI Note Cleaner</h1>
          </div>
          <button onClick={() => setShowSettings(!showSettings)} className="text-gray-400 hover:text-gray-600 text-sm">
            Settings
          </button>
        </div>

        {/* Settings */}
        {showSettings && (
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Gemini API Key</label>
            <div className="flex gap-2">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your Gemini API key"
                className="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:border-emerald-500 focus:ring-0 outline-none"
              />
              <button onClick={handleSaveKey} className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700">
                Save
              </button>
            </div>
            <p className="mt-2 text-xs text-gray-400">Get a free key at <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="text-emerald-600 underline">Google AI Studio</a></p>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 p-6 flex flex-col gap-4">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste anything - transcripts, Spanish, messy notes, voice-to-text dumps..."
            className="w-full min-h-[160px] p-4 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 text-sm leading-relaxed placeholder-gray-400 focus:border-emerald-500 focus:ring-0 outline-none resize-none"
          />

          <div className="flex items-center gap-3">
            <button
              onClick={handleClean}
              disabled={loading}
              className="flex-1 px-4 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Processing</>
              ) : 'Clean'}
            </button>
            <button onClick={handleClear} className="text-sm text-gray-500 hover:text-gray-700 px-3">Clear</button>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          {(output || loading) && (
            <div className="relative">
              <textarea
                value={output}
                readOnly
                placeholder={loading ? 'Cleaning...' : ''}
                className={`w-full min-h-[140px] p-4 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 text-sm leading-relaxed resize-none ${loading ? 'animate-pulse' : ''}`}
              />
              {output && (
                <button
                  onClick={handleCopy}
                  className="absolute top-3 right-3 px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-gray-900 border border-gray-300 hover:border-gray-400 rounded-md bg-white transition-colors"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
