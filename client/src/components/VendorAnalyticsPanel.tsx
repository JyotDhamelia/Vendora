import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis
} from 'recharts';
import axiosClient from '../api/axiosClient';
import { useAIStatus } from '../hooks/useAIStatus';

interface AnalyticsResponse {
  interpretedAs: string;
  result: {
    columns: string[];
    rows: Array<Record<string, string | number>>;
  };
  chartHint: 'bar' | 'line' | 'none';
  answer: string;
  unsupported?: boolean;
}

const EXAMPLE_QUESTIONS = [
  'Which product earned the most last month?',
  'How many orders were delivered this week?',
  'Daily revenue for the last 7 days',
  'Units sold by category this month'
];

const VendorAnalyticsPanel: React.FC = () => {
  const { status: aiStatus } = useAIStatus();
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState<AnalyticsResponse | null>(null);

  if (!aiStatus.analytics) {
    return null;
  }

  const handleAsk = async (qOverride?: string) => {
    const q = (qOverride ?? question).trim();
    if (!q) return;
    if (qOverride) setQuestion(qOverride);

    setLoading(true);
    setError('');

    try {
      const res = await axiosClient.post<AnalyticsResponse>('/api/ai/vendor-analytics', {
        question: q
      });
      setData(res.data);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'AI analytics is unavailable right now. Your orders are listed below.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const xKey = data?.result.columns[0];
  const yKey = data?.result.columns[1];

  return (
    <Paper
      elevation={0}
      sx={{ p: 3, mb: 4, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}
    >
      <Stack direction="row" alignItems="center" gap={1} sx={{ mb: 1 }}>
        <AutoAwesomeIcon color="primary" fontSize="small" />
        <Typography variant="h6" fontWeight={700}>
          Ask about your shop
        </Typography>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Ask natural-language questions about your own orders, revenue, units sold, and reviews.
      </Typography>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="e.g., Which product earned the most last month?"
          value={question}
          onChange={(e) => setQuestion(e.target.value.slice(0, 300))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              void handleAsk();
            }
          }}
          helperText={`${question.length}/300`}
        />
        <Button
          variant="contained"
          onClick={() => void handleAsk()}
          disabled={loading || !question.trim()}
          sx={{ minWidth: 120, height: 40 }}
        >
          {loading ? <CircularProgress size={20} color="inherit" /> : 'Ask'}
        </Button>
      </Stack>

      <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mb: 2 }}>
        {EXAMPLE_QUESTIONS.map((example) => (
          <Chip
            key={example}
            label={example}
            size="small"
            variant="outlined"
            onClick={() => void handleAsk(example)}
            disabled={loading}
          />
        ))}
      </Stack>

      {error && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {data && (
        <Box sx={{ mt: 2 }}>
          <Chip
            size="small"
            color={data.unsupported ? 'warning' : 'info'}
            variant="outlined"
            label={`Interpreted as: ${data.interpretedAs}`}
            sx={{ mb: 1.5 }}
          />

          <Typography variant="body1" sx={{ mb: 2 }}>
            {data.answer}
          </Typography>

          {data.result.rows.length > 0 && (
            <Stack spacing={3}>
              {data.chartHint !== 'none' && xKey && yKey && (
                <Box sx={{ width: '100%', height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    {data.chartHint === 'line' ? (
                      <LineChart data={data.result.rows}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey={xKey} />
                        <YAxis />
                        <RechartsTooltip />
                        <Line type="monotone" dataKey={yKey} stroke="#4f46e5" strokeWidth={2} />
                      </LineChart>
                    ) : (
                      <BarChart data={data.result.rows}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey={xKey} />
                        <YAxis />
                        <RechartsTooltip />
                        <Bar dataKey={yKey} fill="#4f46e5" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    )}
                  </ResponsiveContainer>
                </Box>
              )}

              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      {data.result.columns.map((col) => (
                        <TableCell key={col} sx={{ fontWeight: 700 }}>
                          {col}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.result.rows.map((row, idx) => (
                      <TableRow key={idx}>
                        {data.result.columns.map((col) => (
                          <TableCell key={col}>{row[col]}</TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Stack>
          )}
        </Box>
      )}
    </Paper>
  );
};

export default VendorAnalyticsPanel;

