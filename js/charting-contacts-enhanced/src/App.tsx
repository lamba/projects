import React from 'react';
import { EnhancedSentimentChart } from './components/EnhancedSentimentChart';

const App: React.FC = () => {
  return (
    <div style={{ padding: '20px', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <header style={{ marginBottom: '20px' }}>
        <h1 style={{ color: '#333', margin: '0 0 10px 0' }}>Interactive Sentiment Analysis Dashboard</h1>
        <p style={{ color: '#666' }}>
          Explore and analyze sentiment data with interactive visualizations. 
          Use the controls below to slice and dice your data.
        </p>
      </header>
      
      <EnhancedSentimentChart />
      
      <footer style={{ marginTop: '40px', padding: '20px 0', borderTop: '1px solid #ddd', color: '#888' }}>
        <p>Data visualization powered by Recharts. CSV parsing by PapaParse.</p>
      </footer>
    </div>
  );
};

export default App;
