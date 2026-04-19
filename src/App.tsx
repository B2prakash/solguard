import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Landing from './pages/Landing';
import TokenAnalysis from './pages/TokenAnalysis';
import WalletAnalysis from './pages/WalletAnalysis';

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#0E1420',
            color: '#F0EDE8',
            border: '1px solid rgba(255,255,255,0.08)',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '13px',
          },
        }}
      />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/token/:address" element={<TokenAnalysis />} />
        <Route path="/wallet/:address" element={<WalletAnalysis />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
