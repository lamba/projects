import React from 'react';
import SentimentAnalysisChart from './components/SentimentAnalysisChart';

const App: React.FC = () => {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Contacts Sentiment Analysis Dashboard</h1>
      <SentimentAnalysisChart />
    </div>
  );
};

export default App;