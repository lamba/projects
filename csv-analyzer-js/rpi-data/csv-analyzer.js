#!/usr/bin/env node

/**
 * Basic CSV Data Analyzer
 * 
 * A very simple script for analyzing CSV data files with minimal dependencies
 * 
 * Usage: node basic-csv-analyzer.js --file your_data.csv
 */

const fs = require('fs');
const Papa = require('papaparse');
const { program } = require('commander');

// Configure command line options
program
  .version('1.0.0')
  .requiredOption('-f, --file <path>', 'Path to the CSV file')
  .option('-l, --limit <number>', 'Limit the number of rows to analyze', parseInt, Infinity)
  .option('-s, --sample <number>', 'Sample size for detailed analysis', parseInt, 5)
  .option('-o, --output <path>', 'Save analysis results to a JSON file')
  .option('-v, --verbose', 'Show detailed output')
  .parse(process.argv);

const options = program.opts();

/**
 * Main function to analyze CSV data
 */
function analyzeCSV() {
  console.log('CSV Data Analyzer');
  console.log(`Analyzing file: ${options.file}`);
  
  try {
    // Read the CSV file
    const fileContent = fs.readFileSync(options.file, 'utf8');
    
    // Parse the CSV
    const parseResult = Papa.parse(fileContent, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true
    });
    
    // Limit the number of rows if specified
    const data = options.limit < parseResult.data.length 
      ? parseResult.data.slice(0, options.limit) 
      : parseResult.data;
    
    console.log(`Successfully loaded ${data.length} rows of data`);
    
    // Basic information
    console.log('\n===== BASIC INFORMATION =====');
    const columnCount = Object.keys(data[0] || {}).length;
    console.log(`Rows: ${data.length}`);
    console.log(`Columns: ${columnCount}`);
    
    // Sample data
    console.log('\nSample data:');
    console.log('First', options.sample, 'rows:');
    const sample = data.slice(0, options.sample);
    sample.forEach((row, index) => {
      console.log(`Row ${index + 1}:`, JSON.stringify(row, null, 2));
    });
    
    // Column analysis
    console.log('\n===== COLUMN ANALYSIS =====');
    const columns = Object.keys(data[0] || {});
    const columnInfo = {};
    
    columns.forEach(column => {
      // Get non-null values
      const values = data
        .map(row => row[column])
        .filter(val => val !== null && val !== undefined);
      
      // Count unique values
      const uniqueValues = new Set();
      values.forEach(val => uniqueValues.add(String(val)));
      const uniqueCount = uniqueValues.size;
      
      // Detect column type
      let inferredType = "unknown";
      if (values.length === 0) {
        inferredType = "unknown";
      } else if (typeof values[0] === 'boolean' || [0, 1, '0', '1', 'true', 'false'].includes(values[0])) {
        inferredType = "boolean";
      } else if (typeof values[0] === 'number') {
        inferredType = "numeric";
      } else if (typeof values[0] === 'string') {
        if (uniqueCount <= 30) {
          inferredType = "categorical";
        } else {
          inferredType = "text";
        }
      }
      
      // Calculate missing values
      const nullCount = data.length - values.length;
      const nullPercentage = (nullCount / data.length) * 100;
      
      columnInfo[column] = {
        type: inferredType,
        uniqueCount,
        uniquePercentage: (uniqueCount / data.length) * 100,
        nullCount,
        nullPercentage
      };
      
      // Print column info
      console.log(`${column}: ${inferredType}, ${uniqueCount} unique values, ${nullCount} nulls (${nullPercentage.toFixed(2)}%)`);
    });
    
    // Missing values analysis
    console.log('\n===== MISSING VALUES ANALYSIS =====');
    const columnsWithMissing = {};
    
    columns.forEach(column => {
      const nullCount = columnInfo[column].nullCount;
      if (nullCount > 0) {
        columnsWithMissing[column] = {
          count: nullCount,
          percentage: columnInfo[column].nullPercentage
        };
      }
    });
    
    if (Object.keys(columnsWithMissing).length > 0) {
      console.log("Columns with missing values:");
      Object.entries(columnsWithMissing).forEach(([column, info]) => {
        console.log(`  ${column}: ${info.count} missing (${info.percentage.toFixed(2)}%)`);
      });
    } else {
      console.log("No missing values found!");
    }
    
    // Categorical data analysis
    console.log('\n===== CATEGORICAL DATA ANALYSIS =====');
    const categoricalColumns = columns.filter(column => 
      columnInfo[column].type === "categorical" || columnInfo[column].type === "boolean"
    );
    
    if (categoricalColumns.length > 0) {
      categoricalColumns.forEach(column => {
        console.log(`\n${column} (Top 5 values):`);
        
        // Get value distribution
        const valueCounts = {};
        data.forEach(row => {
          if (row[column] !== null && row[column] !== undefined) {
            const value = String(row[column]);
            valueCounts[value] = (valueCounts[value] || 0) + 1;
          }
        });
        
        // Sort by frequency
        const distribution = Object.entries(valueCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5);
        
        distribution.forEach(([value, count]) => {
          const percentage = (count / (data.length - columnInfo[column].nullCount)) * 100;
          console.log(`  ${value}: ${count} (${percentage.toFixed(2)}%)`);
        });
      });
    } else {
      console.log("No categorical columns found");
    }
    
    // Boolean data analysis
    console.log('\n===== BOOLEAN DATA ANALYSIS =====');
    const booleanColumns = columns.filter(column => columnInfo[column].type === "boolean");
    
    if (booleanColumns.length > 0) {
      booleanColumns.forEach(column => {
        const trueCount = data.filter(row => 
          row[column] === true || row[column] === 1 || row[column] === '1' || row[column] === 'true' || row[column] === 'True'
        ).length;
        
        const falseCount = data.filter(row => 
          row[column] === false || row[column] === 0 || row[column] === '0' || row[column] === 'false' || row[column] === 'False'
        ).length;
        
        const truePercentage = (trueCount / data.length) * 100;
        const falsePercentage = (falseCount / data.length) * 100;
        
        console.log(`${column}: ${trueCount} true (${truePercentage.toFixed(2)}%), ${falseCount} false (${falsePercentage.toFixed(2)}%)`);
      });
    } else {
      console.log("No boolean columns found");
    }
    
    // Numerical data analysis
    console.log('\n===== NUMERICAL DATA ANALYSIS =====');
    const numericalColumns = columns.filter(column => columnInfo[column].type === "numeric");
    
    if (numericalColumns.length > 0) {
      numericalColumns.forEach(column => {
        const values = data
          .map(row => row[column])
          .filter(val => typeof val === 'number' && !isNaN(val));
        
        if (values.length === 0) return;
        
        // Sort values for percentile calculations
        const sortedValues = [...values].sort((a, b) => a - b);
        
        // Calculate statistics
        const sum = values.reduce((acc, val) => acc + val, 0);
        const mean = sum / values.length;
        const min = Math.min(...values);
        const max = Math.max(...values);
        
        // Calculate median
        const mid = Math.floor(values.length / 2);
        const median = values.length % 2 === 0
          ? (sortedValues[mid - 1] + sortedValues[mid]) / 2
          : sortedValues[mid];
        
        // Calculate standard deviation
        const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
        const variance = squaredDiffs.reduce((acc, val) => acc + val, 0) / values.length;
        const stdDev = Math.sqrt(variance);
        
        console.log(`${column}:`);
        console.log(`  Count: ${values.length}`);
        console.log(`  Min: ${min}`);
        console.log(`  Max: ${max}`);
        console.log(`  Mean: ${mean.toFixed(2)}`);
        console.log(`  Median: ${median.toFixed(2)}`);
        console.log(`  Standard Deviation: ${stdDev.toFixed(2)}`);
      });
    } else {
      console.log("No numerical columns found");
    }
    
    // Create full analysis results object
    const analysisResults = {
      fileInfo: {
        filename: options.file,
        rowCount: data.length,
        columnCount: columns.length
      },
      columnInfo: columnInfo,
      missingValues: columnsWithMissing,
      // Add more categories as needed
    };
    
    // Save to file if output path is specified
    if (options.output) {
      fs.writeFileSync(options.output, JSON.stringify(analysisResults, null, 2));
      console.log(`\nAnalysis results saved to ${options.output}`);
    }
    
    console.log('\nAnalysis complete!');
    
  } catch (error) {
    console.error("Error analyzing CSV:", error);
  }
}

// Run the analysis
analyzeCSV();
