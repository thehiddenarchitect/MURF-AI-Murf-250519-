import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useState, useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Sidebar from './components/Sidebar'
import TopNav from './components/TopNav'
import ParticleBackground from './components/ParticleBackground'
import Dashboard from './pages/Dashboard'
import Analyze from './pages/Analyze'
import Scanner from './pages/Scanner'
import Voice from './pages/Voice'
import VoiceAgent from './pages/VoiceAgent'
import AttackSim from './pages/AttackSim'
import Logs from './pages/Logs'

// Create a client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

function AnimatedRoutes() {
  const location = useLocation()
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/analyze" element={<Analyze />} />
        <Route path="/scanner" element={<Scanner />} />
        <Route path="/voice" element={<Voice />} />
        <Route path="/voice-agent" element={<VoiceAgent />} />
        <Route path="/attack-sim" element={<AttackSim />} />
        <Route path="/logs" element={<Logs />} />
      </Routes>
    </AnimatePresence>
  )
}

function App() {
  const [darkMode, setDarkMode] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  useEffect(() => {
    const savedMode = localStorage.getItem('darkMode')
    if (savedMode !== null) {
      setDarkMode(JSON.parse(savedMode))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode))
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className={`min-h-screen ${darkMode ? 'dark' : ''}`}>
          {/* Particle Background */}
          <ParticleBackground />
          
          <div className="flex h-screen text-gray-100 relative z-10">
            {/* Sidebar */}
            <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
            
            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Top Navigation */}
              <TopNav 
                darkMode={darkMode} 
                setDarkMode={setDarkMode}
                toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
              />
              
              {/* Page Content with Matrix Background */}
              <main className="flex-1 overflow-y-auto p-6 matrix-bg">
                <AnimatedRoutes />
              </main>
            </div>
          </div>
          
          {/* Toast Notifications */}
          <Toaster
            position="top-right"
            toastOptions={{
              className: 'bg-gray-800 text-gray-100',
              style: {
                background: 'rgba(31, 41, 55, 0.9)',
                backdropFilter: 'blur(10px)',
                color: '#f3f4f6',
                border: '1px solid #06b6d4',
                boxShadow: '0 0 20px rgba(6, 182, 212, 0.3)',
              },
              success: {
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </div>
      </Router>
    </QueryClientProvider>
  )
}

export default App
