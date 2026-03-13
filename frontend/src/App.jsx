import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

// Import components with correct paths
import Navbar from './components/common/Navbar.jsx';
import Footer from './components/common/Footer.jsx';
import ConnectionStatus from './components/common/ConnectionStatus.jsx';
import LoadingSpinner from './components/common/LoadingSpinner.jsx';
import ErrorBoundary from './components/common/ErrorBoundary.jsx';
import Dashboard from './components/dashboard/Dashboard.jsx';
import LiveTest from './components/live-test/LiveTest.jsx';
import History from './components/history/History.jsx';
import BlockchainVerify from './components/blockchain/BlockchainVerify.jsx';
import QRCodeGen from './components/qr/QRCodeGen.jsx';

// Styles
import './styles/global.css';

function App() {
  const [isConnected, setIsConnected] = useState(false);
  const [esp32Connected, setEsp32Connected] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate connection check
    const timer = setTimeout(() => {
      setIsConnected(true);
      setEsp32Connected(true);
      setLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <ErrorBoundary>
      <Router>
        <div className="app">
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
            }}
          />
          
          <Navbar 
            isConnected={isConnected}
            esp32Connected={esp32Connected}
          />
          
          <ConnectionStatus 
            isConnected={isConnected}
            esp32Connected={esp32Connected}
          />

          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <Dashboard />
                </motion.div>
              } />
              
              <Route path="/live" element={
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <LiveTest />
                </motion.div>
              } />
              
              <Route path="/history" element={
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <History />
                </motion.div>
              } />
              
              <Route path="/verify" element={
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <BlockchainVerify />
                </motion.div>
              } />
              
              <Route path="/qr" element={
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <QRCodeGen />
                </motion.div>
              } />
              
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>

          <Footer />
        </div>
      </Router>
    </ErrorBoundary>
  );
}

export default App;