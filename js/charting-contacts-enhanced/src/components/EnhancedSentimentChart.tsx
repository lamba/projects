// src/components/EnhancedSentimentChart.tsx
import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  ResponsiveContainer, Brush, LineChart, Line, AreaChart, Area,
  ScatterChart, Scatter, ZAxis, ComposedChart
} from 'recharts';
import Papa from 'papaparse';

interface DataRow {
  id: string;
  name: string;
  fullName: string;
  [key: string]: any;
}

interface FilterRange {
  min: number;
  max: number;
  value: number;
}

interface ChartConfig {
  selectedColumns: string[];
  groupByColumn: string | null;
  filterValues: Record<string, number>;
  filterRanges: Record<string, FilterRange>;
  chartType: string;
  sortBy: string;
  displayCount: number;
  secondaryAxis: string | null;
}

export const EnhancedSentimentChart: React.FC = () => {
  // Raw data from CSV
  const [rawData, setRawData] = useState<any[]>([]);
  
  // Processed data
  const [data, setData] = useState<DataRow[]>([]);
  
  // UI state
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // Column information
  const [availableColumns, setAvailableColumns] = useState<string[]>([]);
  
  // Chart configuration
  const [config, setConfig] = useState<ChartConfig>({
    selectedColumns: ['challenges', 'sentimentx'],
    groupByColumn: null,
    filterValues: {},
    filterRanges: {},
    chartType: 'stackedBar',
    sortBy: 'challenges',
    displayCount: 20,
    secondaryAxis: null
  });
  
  // Saved configurations
  const [savedConfigs, setSavedConfigs] = useState<Record<string, ChartConfig>>({});
  const [configName, setConfigName] = useState<string>('');
  
  // Data statistics
  const [dataStats, setDataStats] = useState<Record<string, {min: number, max: number, avg: number}>>({});
  
  // Fetch and process data
  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log('Fetching CSV data...');
        const response = await fetch('/data/sentiment_analysis_results-non-zeros.csv');
        
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        console.log('CSV fetch successful, parsing data...');
        const csvText = await response.text();
        console.log('CSV content length:', csvText.length);
        
        // Parse CSV
        const results = Papa.parse(csvText, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true
        });
        
        console.log('Papa parse results:', results);
        console.log('Number of rows:', results.data.length);
        
        if (results.data.length === 0) {
          // Use test data if CSV is empty or failed to parse
          console.log('Using test data instead');
          const testData = [
            { Name: 'Test Person A', 'Sentiment-x': 80, Challenges: 100 },
            { Name: 'Test Person B', 'Sentiment-x': -50, Challenges: 120 },
            { Name: 'Test Person C', 'Sentiment-x': 70, Challenges: 80 },
            { Name: 'Test Person D', 'Sentiment-x': -30, Challenges: 90 },
            { Name: 'Test Person E', 'Sentiment-x': 60, Challenges: 110 },
          ];
          setRawData(testData);
          processData(testData);
        } else {
          setRawData(results.data);
          processData(results.data);
        }
      } catch (error) {
        console.error('Error fetching or processing data:', error);
        setError('Error loading data. Using test data instead.');
        
        // Use test data on error
        const testData = [
          { Name: 'Test Person A', 'Sentiment-x': 80, Challenges: 100 },
          { Name: 'Test Person B', 'Sentiment-x': -50, Challenges: 120 },
          { Name: 'Test Person C', 'Sentiment-x': 70, Challenges: 80 },
          { Name: 'Test Person D', 'Sentiment-x': -30, Challenges: 90 },
          { Name: 'Test Person E', 'Sentiment-x': 60, Challenges: 110 },
        ];
        setRawData(testData);
        processData(testData);
      }
    };
    
    fetchData();
  }, []);
  
  // Process the data
  const processData = (rawData: any[]) => {
    // Extract all available columns
    const columnSet = new Set<string>();
    rawData.forEach(row => {
      Object.keys(row).forEach(key => {
        if (key !== 'Name' && key !== 'id' && key !== 'name') {
          columnSet.add(key);
        }
      });
    });
    
    const columnsArray = Array.from(columnSet);
    setAvailableColumns(columnsArray);
    
    // Calculate statistics for each column
    const stats: Record<string, {min: number, max: number, avg: number}> = {};
    columnsArray.forEach(column => {
      const values = rawData.map(row => row[column] || 0).filter(val => !isNaN(val));
      const min = Math.min(...values);
      const max = Math.max(...values);
      const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
      
      stats[column] = { min, max, avg };
      
      // Initialize filter ranges
      setConfig(prev => ({
        ...prev,
        filterRanges: {
          ...prev.filterRanges,
          [normalizeColumnName(column)]: { min, max, value: min }
        }
      }));
    });
    
    setDataStats(stats);
    
    // Process the data with normalized names
    const processedData = rawData.map(row => {
      const processedRow: DataRow = {
        id: row.Name || 'Unknown',
        name: shortenName(row.Name || 'Unknown'),
        fullName: row.Name || 'Unknown',
      };
      
      // Add all other columns
      columnsArray.forEach(column => {
        const columnKey = normalizeColumnName(column);
        processedRow[columnKey] = row[column] || 0;
      });
      
      // Calculate total if needed columns exist
      if (row.Challenges !== undefined && row['Sentiment-x'] !== undefined) {
        processedRow.total = (row.Challenges || 0) + Math.abs(row['Sentiment-x'] || 0);
      } else {
        processedRow.total = 0;
      }
      
      return processedRow;
    });
    
    setData(processedData);
    setLoading(false);
  };
  
  // Function to shorten names for better display - abbreviating the last part
  const shortenName = (name: string): string => {
    if (!name) return 'Unknown';
    const words = name.split(' ');
    if (words.length > 1) {
      // Keep first name intact and abbreviate last names
      return words[0] + ' ' + words.slice(1).map(w => w[0]).join('.');
    }
    return name;
  };
  
  // Normalize column names (remove spaces, dashes, etc.)
  const normalizeColumnName = (column: string): string => {
    return column.replace(/[\s-]/g, '').toLowerCase();
  };
  
  // Denormalize column names (for display)
  const denormalizeColumnName = (column: string): string => {
    // Find the original column name from available columns
    for (const availCol of availableColumns) {
      if (normalizeColumnName(availCol) === column) {
        return availCol;
      }
    }
    
    // Return the input if no match is found
    return column.charAt(0).toUpperCase() + column.slice(1);
  };
  
  // Prepare chart data with filtering, grouping, and sorting
  const prepareChartData = () => {
    let filteredData = [...data];
    
    // Apply filters
    Object.entries(config.filterValues).forEach(([column, value]) => {
      filteredData = filteredData.filter(row => {
        const rowValue = row[column];
        return rowValue !== undefined && rowValue >= value;
      });
    });
    
    // Apply grouping if needed
    if (config.groupByColumn) {
      return prepareGroupedData(filteredData);
    }
    
    // Sort data
    if (config.sortBy === 'name') {
      filteredData.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      filteredData.sort((a, b) => {
        const valA = a[config.sortBy] || 0;
        const valB = b[config.sortBy] || 0;
        return valB - valA; // Descending order
      });
    }
    
    // Return the limited number of rows
    return filteredData.slice(0, config.displayCount);
  };
  
  // Prepare grouped data
  const prepareGroupedData = (filteredData: DataRow[]) => {
    if (!config.groupByColumn) return filteredData;
    
    // Create groups
    const groups: Record<string, any> = {};
    
    filteredData.forEach(row => {
      const groupValue = row[config.groupByColumn!];
      const groupKey = String(groupValue);
      
      if (!groups[groupKey]) {
        groups[groupKey] = {
          name: `${denormalizeColumnName(config.groupByColumn!)}: ${groupKey}`,
          fullName: `${denormalizeColumnName(config.groupByColumn!)}: ${groupKey}`,
          count: 0,
          id: groupKey
        };
        
        // Initialize all selected columns to 0
        config.selectedColumns.forEach(col => {
          groups[groupKey][col] = 0;
        });
      }
      
      // Add values from this row to the group
      config.selectedColumns.forEach(col => {
        groups[groupKey][col] += (row[col] || 0);
      });
      
      groups[groupKey].count += 1;
    });
    
    // Convert groups object to array
    const groupedData = Object.values(groups);
    
    // Sort grouped data
    if (config.sortBy === 'count') {
      groupedData.sort((a, b) => b.count - a.count);
    } else if (config.selectedColumns.includes(config.sortBy)) {
      groupedData.sort((a, b) => b[config.sortBy] - a[config.sortBy]);
    } else {
      groupedData.sort((a, b) => a.name.localeCompare(b.name));
    }
    
    return groupedData;
  };
  
  // Get column color
  const getColumnColor = (column: string, index: number) => {
    const colorScheme = [
      '#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#0088fe', '#00c49f', 
      '#ffbb28', '#ff8042', '#00c49f', '#FFCC00', '#FF9900', '#FF6600'
    ];
    
    if (column === 'challenges') return '#8884d8';
    if (column === 'sentimentx') return '#82ca9d';
    return colorScheme[index % colorScheme.length];
  };
  
  // Custom tooltip
  const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      
      return (
        <div style={{ 
          backgroundColor: '#fff', 
          padding: '10px', 
          border: '1px solid #ccc',
          borderRadius: '4px'
        }}>
          <p style={{ margin: 0, fontWeight: 'bold' }}>{data.fullName}</p>
          {config.selectedColumns.map(column => (
            <p key={column} style={{ margin: 0 }}>
              {denormalizeColumnName(column)}: {data[column]?.toFixed(2) || 0}
            </p>
          ))}
          {data.count !== undefined && (
            <p style={{ margin: 0 }}>Count: {data.count}</p>
          )}
        </div>
      );
    }
    return null;
  };
  
  // Handle config changes
  const updateConfig = (changes: Partial<ChartConfig>) => {
    setConfig(prev => ({ ...prev, ...changes }));
  };
  
  // Save current configuration
  const saveCurrentConfig = () => {
    if (!configName.trim()) return;
    
    setSavedConfigs(prev => ({
      ...prev,
      [configName]: { ...config }
    }));
    
    setConfigName('');
  };
  
  // Load a saved configuration
  const loadConfig = (name: string) => {
    if (!name || !savedConfigs[name]) return;
    setConfig(savedConfigs[name]);
  };
  
  // Export filtered data to CSV
  const exportToCSV = (data: any[]) => {
    // Prepare data for export
    const exportData = data.map(row => {
      const exportRow: Record<string, any> = { Name: row.fullName };
      
      config.selectedColumns.forEach(column => {
        exportRow[denormalizeColumnName(column)] = row[column];
      });
      
      if (row.count !== undefined) {
        exportRow.Count = row.count;
      }
      
      return exportRow;
    });
    
    // Generate CSV
    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    // Create download link
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'filtered_sentiment_data.csv');
    document.body.appendChild(link);
    link.click();
    
    // Clean up
    document.body.removeChild(link);
  };

  // Chart rendering function 
  const renderChart = () => {
    if (config.chartType === 'stackedBar') {
      return (
        <BarChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 60, bottom: 100 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="name" 
            angle={-45} 
            textAnchor="end" 
            height={100} 
            interval={0}
            tick={{ fontSize: 12 }}
          />
          <YAxis />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          {config.selectedColumns.map((column, index) => (
            <Bar 
              key={column} 
              dataKey={column} 
              name={denormalizeColumnName(column)} 
              stackId="a" 
              fill={getColumnColor(column, index)} 
            />
          ))}
          <Brush dataKey="name" height={30} stroke="#8884d8" />
        </BarChart>
      );
    } 
    
    if (config.chartType === 'groupedBar') {
      return (
        <BarChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 60, bottom: 100 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="name" 
            angle={-45} 
            textAnchor="end" 
            height={100} 
            interval={0}
            tick={{ fontSize: 12 }}
          />
          <YAxis />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          {config.selectedColumns.map((column, index) => (
            <Bar 
              key={column} 
              dataKey={column} 
              name={denormalizeColumnName(column)} 
              fill={getColumnColor(column, index)} 
            />
          ))}
          <Brush dataKey="name" height={30} stroke="#8884d8" />
        </BarChart>
      );
    }
    
    if (config.chartType === 'line') {
      return (
        <LineChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 60, bottom: 100 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="name" 
            angle={-45} 
            textAnchor="end" 
            height={100} 
            interval={0}
            tick={{ fontSize: 12 }}
          />
          <YAxis />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          {config.selectedColumns.map((column, index) => (
            <Line 
              key={column} 
              type="monotone" 
              dataKey={column} 
              name={denormalizeColumnName(column)} 
              stroke={getColumnColor(column, index)} 
              activeDot={{ r: 8 }}
            />
          ))}
          <Brush dataKey="name" height={30} stroke="#8884d8" />
        </LineChart>
      );
    }
    
    if (config.chartType === 'area') {
      return (
        <AreaChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 60, bottom: 100 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="name" 
            angle={-45} 
            textAnchor="end" 
            height={100} 
            interval={0}
            tick={{ fontSize: 12 }}
          />
          <YAxis />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          {config.selectedColumns.map((column, index) => (
            <Area 
              key={column} 
              type="monotone" 
              dataKey={column} 
              name={denormalizeColumnName(column)} 
              fill={getColumnColor(column, index)} 
              stroke={getColumnColor(column, index)}
              fillOpacity={0.6}
            />
          ))}
          <Brush dataKey="name" height={30} stroke="#8884d8" />
        </AreaChart>
      );
    }
    
    if (config.chartType === 'scatter' && config.secondaryAxis) {
      return (
        <ScatterChart
          margin={{ top: 20, right: 30, left: 60, bottom: 100 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            type="number" 
            dataKey={config.selectedColumns[0]} 
            name={denormalizeColumnName(config.selectedColumns[0])} 
          />
          <YAxis 
            type="number" 
            dataKey={config.secondaryAxis} 
            name={denormalizeColumnName(config.secondaryAxis)} 
          />
          <ZAxis dataKey="name" name="name" />
          <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
          <Legend />
          <Scatter 
            name="Data Points" 
            data={chartData}
            fill="#8884d8"
          />
        </ScatterChart>
      );
    }
    
    if (config.chartType === 'composed' && config.secondaryAxis) {
      return (
        <ComposedChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 60, bottom: 100 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="name" 
            angle={-45} 
            textAnchor="end" 
            height={100} 
            interval={0}
            tick={{ fontSize: 12 }}
          />
          <YAxis yAxisId="left" />
          <YAxis yAxisId="right" orientation="right" />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          {config.selectedColumns.map((column, index) => {
            // Primary column as bars
            if (column === config.selectedColumns[0]) {
              return (
                <Bar 
                  key={column} 
                  dataKey={column} 
                  name={denormalizeColumnName(column)} 
                  fill={getColumnColor(column, index)} 
                  yAxisId="left"
                />
              );
            } else if (column === config.secondaryAxis) {
              // Secondary axis as line
              return (
                <Line 
                  key={column}
                  type="monotone"
                  dataKey={column} 
                  name={denormalizeColumnName(column)} 
                  stroke={getColumnColor(column, index)} 
                  yAxisId="right"
                />
              );
            } else {
              return null;
            }
          })}
          <Brush dataKey="name" height={30} stroke="#8884d8" />
        </ComposedChart>
      );
    }
    
    // Default fallback
    return (
      <BarChart
        data={chartData}
        margin={{ top: 20, right: 30, left: 60, bottom: 100 }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis 
          dataKey="name" 
          angle={-45} 
          textAnchor="end" 
          height={100} 
          interval={0}
          tick={{ fontSize: 12 }}
        />
        <YAxis />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        {config.selectedColumns.map((column, index) => (
          <Bar 
            key={column} 
            dataKey={column} 
            name={denormalizeColumnName(column)} 
            stackId="a" 
            fill={getColumnColor(column, index)} 
          />
        ))}
        <Brush dataKey="name" height={30} stroke="#8884d8" />
      </BarChart>
    );
  };

  // Render loading state
  if (loading) {
    return <div>Loading data...</div>;
  }
  
  // Render error state
  if (error && data.length === 0) {
    return <div>Error: {error}</div>;
  }
  
  // Get chart data
  const chartData = prepareChartData();
  
  return (
    <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: '1200px', margin: '0 auto' }}>
      <h2>Enhanced Sentiment Analysis Dashboard</h2>
      
      {/* Chart Controls Panel */}
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '15px', 
        margin: '20px 0', 
        padding: '15px', 
        border: '1px solid #ddd', 
        borderRadius: '5px',
        backgroundColor: '#f9f9f9'
      }}>
        <h3 style={{ margin: '0 0 10px 0' }}>Chart Controls</h3>
        
        {/* Chart Type Selection */}
        <div>
          <label htmlFor="chartType" style={{ fontWeight: 'bold', marginRight: '10px' }}>Chart Type:</label>
          <select 
            id="chartType" 
            value={config.chartType} 
            onChange={e => updateConfig({ chartType: e.target.value })}
            style={{ padding: '6px 10px', borderRadius: '4px', border: '1px solid #ccc' }}
          >
            <option value="stackedBar">Stacked Bar</option>
            <option value="groupedBar">Grouped Bar</option>
            <option value="line">Line</option>
            <option value="area">Area</option>
            <option value="scatter">Scatter</option>
            <option value="composed">Composed</option>
          </select>
          
          {(config.chartType === 'scatter' || config.chartType === 'composed') && (
            <div style={{ marginTop: '10px' }}>
              <label htmlFor="secondaryAxis" style={{ marginRight: '10px' }}>Y-Axis Column:</label>
              <select 
                id="secondaryAxis" 
                value={config.secondaryAxis || ''} 
                onChange={e => updateConfig({ secondaryAxis: e.target.value || null })}
                style={{ padding: '6px 10px', borderRadius: '4px', border: '1px solid #ccc' }}
              >
                <option value="">Select column...</option>
                {config.selectedColumns.map(column => (
                  <option key={column} value={column}>{denormalizeColumnName(column)}</option>
                ))}
              </select>
            </div>
          )}
        </div>
        
        {/* Column Selection */}
        <div>
          <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>Select Columns to Display:</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {availableColumns.map(column => {
              const normalizedCol = normalizeColumnName(column);
              return (
                <label 
                  key={normalizedCol} 
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    padding: '4px 8px',
                    backgroundColor: config.selectedColumns.includes(normalizedCol) ? '#e6f3ff' : 'transparent',
                    border: '1px solid #ccc',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={config.selectedColumns.includes(normalizedCol)}
                    onChange={() => {
                      if (config.selectedColumns.includes(normalizedCol)) {
                        updateConfig({ 
                          selectedColumns: config.selectedColumns.filter(c => c !== normalizedCol) 
                        });
                      } else {
                        updateConfig({ 
                          selectedColumns: [...config.selectedColumns, normalizedCol] 
                        });
                      }
                    }}
                    style={{ marginRight: '5px' }}
                  />
                  <span>{column}</span>
                </label>
              );
            })}
          </div>
        </div>
        
        {/* Sort & Display Options */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
          {/* Group By */}
          <div>
            <label htmlFor="groupBy" style={{ fontWeight: 'bold', marginRight: '10px' }}>Group By:</label>
            <select 
              id="groupBy" 
              value={config.groupByColumn || ''} 
              onChange={e => updateConfig({ groupByColumn: e.target.value || null })}
              style={{ padding: '6px 10px', borderRadius: '4px', border: '1px solid #ccc' }}
            >
              <option value="">No Grouping</option>
              {availableColumns.map(column => {
                const normalizedCol = normalizeColumnName(column);
                return (
                  <option key={normalizedCol} value={normalizedCol}>{column}</option>
                );
              })}
            </select>
          </div>
          
          {/* Sort By */}
          <div>
            <label htmlFor="sortBy" style={{ fontWeight: 'bold', marginRight: '10px' }}>Sort By:</label>
            <select 
              id="sortBy" 
              value={config.sortBy} 
              onChange={e => updateConfig({ sortBy: e.target.value })}
              style={{ padding: '6px 10px', borderRadius: '4px', border: '1px solid #ccc' }}
            >
              {config.groupByColumn && (
                <option value="count">Count (High to Low)</option>
              )}
              {config.selectedColumns.map(column => (
                <option key={column} value={column}>{denormalizeColumnName(column)} (High to Low)</option>
              ))}
              <option value="name">Name (A to Z)</option>
            </select>
          </div>
          
          {/* Display Count */}
          <div>
            <label htmlFor="displayCount" style={{ fontWeight: 'bold', marginRight: '10px' }}>Show Top:</label>
            <select 
              id="displayCount" 
              value={config.displayCount} 
              onChange={e => updateConfig({ displayCount: parseInt(e.target.value) })}
              style={{ padding: '6px 10px', borderRadius: '4px', border: '1px solid #ccc' }}
            >
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
              <option value="200">200</option>
              <option value="500">500</option>
            </select>
          </div>
        </div>
        
        {/* Filters */}
        <div>
          <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>Filter by minimum values:</div>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', 
            gap: '10px',
            maxHeight: '200px',
            overflowY: 'auto',
            padding: '5px'
          }}>
            {availableColumns.map(column => {
              const normalizedCol = normalizeColumnName(column);
              const range = config.filterRanges[normalizedCol];
              
              if (!range) return null;
              
              return (
                <div key={`filter-${normalizedCol}`} style={{ marginBottom: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <label>{column}:</label>
                    <span>{config.filterValues[normalizedCol] || range.min}</span>
                  </div>
                  <input
                    type="range"
                    min={range.min}
                    max={range.max}
                    step={(range.max - range.min) / 100}
                    value={config.filterValues[normalizedCol] || range.min}
                    onChange={e => {
                      const newFilterValues = {
                        ...config.filterValues,
                        [normalizedCol]: parseFloat(e.target.value)
                      };
                      updateConfig({ filterValues: newFilterValues });
                    }}
                    style={{ width: '100%' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8em', color: '#666' }}>
                    <span>{range.min.toFixed(1)}</span>
                    <span>{range.max.toFixed(1)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        {/* Save/Load Configuration */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
          <input 
            type="text" 
            value={configName} 
            onChange={e => setConfigName(e.target.value)}
            placeholder="Configuration name"
            style={{ padding: '6px 10px', borderRadius: '4px', border: '1px solid #ccc', flex: 1 }}
          />
          <button 
            onClick={saveCurrentConfig} 
            disabled={!configName.trim()}
            style={{ 
              padding: '6px 12px', 
              backgroundColor: !configName.trim() ? '#ccc' : '#4CAF50', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px',
              cursor: configName.trim() ? 'pointer' : 'not-allowed'
            }}
          >
            Save Config
          </button>
          <select 
            onChange={e => loadConfig(e.target.value)}
            style={{ padding: '6px 10px', borderRadius: '4px', border: '1px solid #ccc' }}
          >
            <option value="">Load configuration...</option>
            {Object.keys(savedConfigs).map(name => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
          <button 
            onClick={() => exportToCSV(chartData)}
            style={{ 
              padding: '6px 12px', 
              backgroundColor: '#2196F3', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Export Data
          </button>
        </div>
      </div>
      
      {/* Chart Display */}
      <div style={{ 
        width: '100%', 
        height: '600px', 
        marginTop: '20px', 
        border: '1px solid #ddd', 
        borderRadius: '5px',
        padding: '10px'
      }}>
        <ResponsiveContainer>
          {renderChart()}
        </ResponsiveContainer>
      </div>
      
      {/* Data Summary */}
      <div style={{ 
        marginTop: '20px', 
        padding: '15px',
        border: '1px solid #ddd',
        borderRadius: '5px'
      }}>
        <h3 style={{ margin: '0 0 10px 0' }}>Data Summary</h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
          <div>Total records: <strong>{data.length}</strong></div>
          <div>Records displayed: <strong>{chartData.length}</strong></div>
          <div>
            {config.groupByColumn ? 
              `Grouped by: ${denormalizeColumnName(config.groupByColumn)}` : 
              'No grouping applied'}
          </div>
        </div>
        
        <div style={{ marginTop: '15px' }}>
          <h4 style={{ margin: '0 0 10px 0' }}>Column Statistics</h4>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', 
            gap: '15px',
            maxHeight: '200px',
            overflowY: 'auto',
            padding: '5px'
          }}>
            {Object.entries(dataStats).map(([column, stats]) => (
              <div 
                key={`stats-${column}`} 
                style={{ 
                  padding: '10px', 
                  border: '1px solid #eee', 
                  borderRadius: '4px',
                  backgroundColor: config.selectedColumns.includes(normalizeColumnName(column)) ? 
                    '#f0f8ff' : '#f9f9f9'
                }}
              >
                <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>{column}</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px' }}>
                  <div>Min: <strong>{stats.min.toFixed(2)}</strong></div>
                  <div>Max: <strong>{stats.max.toFixed(2)}</strong></div>
                  <div>Avg: <strong>{stats.avg.toFixed(2)}</strong></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Documentation */}
      <div style={{ marginTop: '20px', padding: '15px', border: '1px solid #ddd', borderRadius: '5px' }}>
        <h3 style={{ margin: '0 0 10px 0' }}>Dashboard Features</h3>
        <ul style={{ paddingLeft: '20px' }}>
          <li><strong>Multiple chart types</strong>: Switch between stacked bar, grouped bar, line, area, scatter, and composed charts</li>
          <li><strong>Dynamic column selection</strong>: Choose which data columns to include in the visualization</li>
          <li><strong>Advanced filtering</strong>: Filter data using interactive sliders for each column</li>
          <li><strong>Grouping functionality</strong>: Group data by any column for aggregated analysis</li>
          <li><strong>Flexible sorting</strong>: Sort data by any column or by grouped counts</li>
          <li><strong>Interactive brushing</strong>: Zoom and focus on specific sections of the chart</li>
          <li><strong>Save/load configurations</strong>: Save your favorite visualization setups and reload them later</li>
          <li><strong>Data export</strong>: Export filtered data to CSV for further analysis</li>
          <li><strong>Statistics summary</strong>: View key statistics for each column in your dataset</li>
        </ul>
      </div>
    </div>
  );
};
