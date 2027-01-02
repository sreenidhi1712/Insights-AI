import { Box, Chip, ChipProps, Paper, Typography } from '@mui/material';
import TableView from './TableView';
import ChartView from './ChartView';
import type { AgentResponse } from '../types';

interface MessageProps {
  message: { role: 'user' | 'agent'; content: string; response?: AgentResponse };
}

const chipVariant = (variant: 'success' | 'warning' | 'error' | 'info'): ChipProps => ({
  size: 'small',
  color: variant,
  variant: 'outlined',
  sx: { mr: 1, fontSize: '0.7rem' },
});

export default function Message({ message }: MessageProps) {
  const isUser = message.role === 'user';

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        mb: 3,
        alignItems: isUser ? 'flex-end' : 'flex-start',
      }}
    >
      <Paper
        sx={{
          p: 1.5,
          borderRadius: 2,
          maxWidth: '85%',
          ...(isUser
            ? {
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                alignSelf: 'flex-end',
              }
            : {
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
              }),
        }}
      >
        <Typography variant="body1">{message.content}</Typography>
        {message.response?.sql && (
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, fontStyle: 'italic' }}>
            SQL: {message.response.sql}
          </Typography>
        )}
      </Paper>

      {message.role === 'agent' && message.response && (
        <Box sx={{ alignSelf: 'flex-start', mt: 0.5 }}>
          <Chip label="response" {...chipVariant('info')} />
          {message.response.humanIntervention && (
            <Chip label="needs clarification" {...chipVariant('warning')} />
          )}
          {message.response.error && (
            <Chip label="error" {...chipVariant('error')} />
          )}
        </Box>
      )}

      {message.role === 'agent' && message.response && (
        <Box sx={{ alignSelf: 'flex-start', mt: 1, width: '85%' }}>
          {message.response.humanIntervention && (
            <Box sx={{ bgcolor: 'warning.light', p: 1, borderRadius: 1, mb: 1 }}>
              <Typography variant="body2" color="warning.dark">
                {message.response.clarification || 'I need clarification — could you rephrase your question?'}
              </Typography>
            </Box>
          )}
          {message.response.error && (
            <Box sx={{ bgcolor: 'error.light', p: 1, borderRadius: 1, mb: 1 }}>
              <Typography variant="body2" color="error.dark">
                {message.response.error}
              </Typography>
            </Box>
          )}
          {!message.response.humanIntervention && !message.response.error && (
            <>
              <Typography variant="body2" sx={{ mb: 1 }}>
                {message.response.answer}
              </Typography>
              {message.response.type === 'table' && message.response.columns && message.response.data ? (
                <TableView
                  columns={message.response.columns}
                  data={message.response.data}
                  sql={message.response.sql}
                />
              ) : null}
              {message.response.type === 'chart' && message.response.columns && message.response.data && message.response.chart ? (
                <ChartView
                  data={message.response.data}
                  chartSpec={
                    message.response.chart as {
                      type: 'bar' | 'line' | 'pie';
                      xColumn: string;
                      yColumn: string;
                      title: string;
                    }
                  }
                />
              ) : null}
            </>
          )}
        </Box>
      )}
    </Box>
  );
}
