import React from 'react'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('ReviewPilot UI error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
          <div className="mx-auto max-w-2xl rounded-2xl border border-red-400/30 bg-red-500/10 p-6 shadow-2xl">
            <h1 className="text-2xl font-black">Something went wrong</h1>
            <p className="mt-3 text-sm leading-7 text-red-100">
              The UI crashed before rendering. Open the browser console to see the full error.
            </p>
            <pre className="mt-5 overflow-auto rounded-xl bg-slate-950 p-4 text-xs text-red-200">
              {String(this.state.error?.message || this.state.error || 'Unknown error')}
            </pre>
          </div>
        </main>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
