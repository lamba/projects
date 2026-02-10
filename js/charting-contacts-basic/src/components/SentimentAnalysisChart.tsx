import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  ResponsiveContainer, Brush 
} from 'recharts';
import Papa from 'papaparse';

interface DataRow {
  id: string;
  name: string;
  fullName: string;
  sentimentX: number;
  challenges: number;
  total: number;
}

const SentimentAnalysisChart: React.FC = () => {
  const [data, setData] = useState<DataRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [displayCount, setDisplayCount] = useState<number>(20);
  const [sortBy, setSortBy] = useState<string>('challenges');
  const [availableColumns, setAvailableColumns] = useState<string[]>([]);
  const [selectedColumns, setSelectedColumns] = useState<string[]>(['challenges', 'sentimentX']);
  const [groupByColumn, setGroupByColumn] = useState<string | null>(null);
  const [filterValues, setFilterValues] = useState<Record<string, any>>({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('./data/sentiment_analysis_results-non-zeros.csv');
        const csvText = await response.text();
        
        // Parse CSV
        const results = Papa.parse(csvText, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true
        });
        
        const columns = results.meta.fields || [];
        setAvailableColumns(columns.filter(col => 
          col !== 'Name' && col !== 'id' && col !== 'name'
        ));

        // Process data
        let processedData = results.data.map((row: any) => {
          // Shorten name
          const shortName = shortenName(row.Name);
          
          return {
            id: row.Name,
            name: shortName,
            fullName: row.Name,
            sentimentX: row['Sentiment-x'] || 0,
            challenges: row.Challenges || 0,
            // Calculate total for sorting
            total: (row.Challenges || 0) + Math.abs(row['Sentiment-x'] || 0)
          };
        });
        
        // Filter out rows with null/undefined data
        processedData = processedData.filter((row: any) => 
          row.challenges !== null && 
          row.challenges !== undefined &&
          row.sentimentX !== null &&
          row.sentimentX !== undefined
        );
        
        setData(processedData);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching or processing data:', error);
        setError('Error loading data. Please try again.');
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);
  
  // Function to shorten names for better display - abbreviating the last part instead
  const shortenName = (name: string): string => {
    if (!name) return 'Unknown';
    const words = name.split(' ');
    if (words.length > 1) {
      // Keep first name intact and abbreviate last names
      return words[0] + ' ' + words.slice(1).map(w => w[0]).join('.');
    }
    return name;
  };
  
  // Sort and slice data based on user selection
  const prepareChartData = (): DataRow[] => {
    let sortedData = [...data];
    
    // Sort based on selected criteria
    if (sortBy === 'challenges') {
      sortedData.sort((a, b) => b.challenges - a.challenges);
    } else if (sortBy === 'sentiment') {
      sortedData.sort((a, b) => b.sentimentX - a.sentimentX);
    } else if (sortBy === 'total') {
      sortedData.sort((a, b) => b.total - a.total);
    } else if (sortBy === 'name') {
      sortedData.sort((a, b) => a.name.localeCompare(b.name));
    }
    
    // Return only the number of items to display
    return sortedData.slice(0, displayCount);
  };
  
  // Custom tooltip for stacked bars
  const CustomTooltip: React.FC<any> = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div style={{ 
          backgroundColor: '#fff', 
          padding: '10px', 
          border: '1px solid #ccc',
          borderRadius: '4px'
        }}>
          <p style={{ margin: 0 }}><strong>{data.fullName}</strong></p>
          <p style={{ margin: 0 }}>Sentiment-x: {data.sentimentX.toFixed(2)}</p>
          <p style={{ margin: 0 }}>Challenges: {data.challenges}</p>
          <p style={{ margin: 0 }}>Total: {data.total.toFixed(2)}</p>
        </div>
      );
    }
    return null;
  };
  
  // Handle display count change
  const handleDisplayCountChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const count = parseInt(e.target.value);
    setDisplayCount(count);
  };
  
  // Handle sort change
  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortBy(e.target.value);
  };
  
  if (loading) {
    return <div>Loading data...</div>;
  }
  
  if (error) {
    return <div>{error}</div>;
  }
  
  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <h2>Sentiment Analysis Results - Stacked Bar Chart</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '20px', marginBottom: '10px' }}>
          <div>
            <label htmlFor="displayCount" style={{ marginRight: '8px' }}>Show Top:</label>
            <select 
              id="displayCount" 
              value={displayCount} 
              onChange={handleDisplayCountChange}
              style={{ padding: '4px 8px' }}
            >
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
              <option value="200">200</option>
            </select>
          </div>
          
          <div>
            <label htmlFor="sortBy" style={{ marginRight: '8px' }}>Sort By:</label>
            <select 
              id="sortBy" 
              value={sortBy} 
              onChange={handleSortChange}
              style={{ padding: '4px 8px' }}
            >
              <option value="challenges">Challenges (High to Low)</option>
              <option value="sentiment">Sentiment-x (High to Low)</option>
              <option value="total">Total Value (High to Low)</option>
              <option value="name">Name (A to Z)</option>
            </select>
          </div>
        </div>
      </div>
      
      <div style={{ width: '100%', height: '600px' }}>
        <ResponsiveContainer>
          <BarChart
            data={prepareChartData()}
            margin={{ top: 20, right: 30, left: 60, bottom: 100 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="name" 
              angle={-45} 
              textAnchor="end" 
              height={100} 
              interval={0}  // Show all labels
              tick={{ fontSize: 12 }}
            />
            <YAxis />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="challenges" name="Challenges" stackId="a" fill="#8884d8" />
            <Bar dataKey="sentimentX" name="Sentiment-x" stackId="a" fill="#82ca9d" />
            <Brush dataKey="name" height={30} stroke="#8884d8" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      
      <div style={{ marginTop: '20px' }}>
        <h3>Chart Features:</h3>
        <ul>
          <li>Stacked bars showing both Challenges and Sentiment-x values</li>
          <li>Interactive tooltips - hover over bars to see details</li>
          <li>Adjustable display count - show 10 to 200 rows</li>
          <li>Multiple sorting options</li>
          <li>Brush feature - drag to zoom and focus on specific sections</li>
        </ul>
      </div>
    </div>
  );
};

export default SentimentAnalysisChart;