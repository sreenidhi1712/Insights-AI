import {
  Bar,
  BarChart,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useMemo } from 'react';
import { Box, Paper, Typography, Alert } from '@mui/material';

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6366f1'];

interface ChartViewProps {
  data: Record<string, unknown>[];
  chartSpec: { type?: 'bar' | 'line' | 'pie'; xColumn?: string; yColumn?: string; title?: string };
}

function getColor(index: number) {
  return COLORS[index % COLORS.length];
}

export default function ChartView({ data, chartSpec }: ChartViewProps) {
  const type = chartSpec.type || 'bar';
  const xColumn = chartSpec.xColumn || '';
  const yColumn = chartSpec.yColumn || 0;
  const title = chartSpec.title || 'Chart';

  console.log('ChartView data:', chartSpec, data);

  // Coerce y-column values to numbers: SQL backends often serialize numeric
  // columns as strings, and recharts draws nothing for NaN scale values.
  const numericData = useMemo(
    () =>
      data.map((row) => {
        const value = row[yColumn];
        const num = value === null || value === undefined ? 0 : Number(value);
        return { ...row, [yColumn]: Number.isFinite(num) ? num : 0 };
      }),
    [data, yColumn]
  );

  // Defensive: if no data or missing columns, show empty state instead of blank chart
  if (!data || data.length === 0) {
    return (
      <Box sx={{ mb: 2, minHeight: 350, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Alert severity="info" sx={{ width: '100%', maxWidth: 400 }}>
          No data available to chart.
        </Alert>
      </Box>
    );
  }

  if (!xColumn || !yColumn) {
    return (
      <Box sx={{ mb: 2, minHeight: 350, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Alert severity="warning" sx={{ width: '100%', maxWidth: 400 }}>
          Chart columns not specified by the backend.
        </Alert>
      </Box>
    );
  }

  // Verify the columns exist in the data
  const firstRow = data[0];
  const hasX = firstRow && xColumn in firstRow;
  const hasY = firstRow && yColumn in firstRow;

  if (!hasX || !hasY) {
    return (
      <Box sx={{ mb: 2, minHeight: 350, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Alert severity="warning" sx={{ width: '100%', maxWidth: 500 }}>
          Chart columns ("{xColumn}", "{yColumn}") not found in data. Available: {Object.keys(firstRow ?? {}).join(', ')}
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ mb: 2, height: 500 }}>
      <Paper sx={{ p: 2, height: '100%', minHeight: 350 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
          {title}
        </Typography>
        <ResponsiveContainer width="100%" height="100%">
          {type === 'bar' ? (
            <BarChart data={numericData}>
              <Tooltip />
              <XAxis dataKey={xColumn} />
              <YAxis />
              <Bar dataKey={yColumn} fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : type === 'line' ? (
            <LineChart data={numericData}>
              <Tooltip />
              <XAxis dataKey={xColumn} />
              <YAxis />
              <Line type="monotone" dataKey={yColumn} stroke="#4f46e5" strokeWidth={2} dot={false} />
            </LineChart>
          ) : (
            <PieChart>
              <Tooltip />
              <Pie
                dataKey={yColumn}
                nameKey={xColumn}
                data={numericData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                fill="#8884d8"
                label
              >
                {data.map((_entry, index) => (
                  <Cell key={`cell-${index}`} fill={getColor(index)} />
                ))}
              </Pie>
            </PieChart>
          )}
        </ResponsiveContainer>
      </Paper>
    </Box>
  );
}
