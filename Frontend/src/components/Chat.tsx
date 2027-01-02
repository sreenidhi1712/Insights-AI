import { Box, Container, CssBaseline, Paper, Typography } from '@mui/material';
import { ChatMessage } from '../types';
import { useCallback, useState } from 'react';
import { askQuestion } from '../services/api';
import InputBox from './InputBox';
import Message from './Message';

function Chat() {

    const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [threadId] = useState(() => `thread-${Date.now()}`);

  const handleAsk = useCallback(
    async (question: string) => {
      const userMessage: ChatMessage = {
        id: `msg-${Date.now()}`,
        role: 'user',
        content: question,
        createdAt: new Date(),
      };
      setMessages((prev) => [...prev, userMessage]);
      setLoading(true);

      try {
        const result = await askQuestion(question, threadId);

        const agentMessage: ChatMessage = {
          id: `msg-${Date.now()}-agent`,
          role: 'agent',
          content: result.response.answer,
          response: result.response,
          createdAt: new Date(),
        };
        setMessages((prev) => [...prev, agentMessage]);
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        setMessages((prev) => [
          ...prev,
          {
            id: `msg-${Date.now()}-agent`,
            role: 'agent',
            content: 'Sorry, something went wrong.',
            response: { type: 'text', answer: errorMsg, error: errorMsg },
            createdAt: new Date(),
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [threadId]
  );
  return (
     <Container maxWidth="lg" sx={{ py: 4 }}>
      <CssBaseline />
      <Paper sx={{ p: 3, borderRadius: 3, mb: 4 }}>
        <Typography variant="h5" component="h1" sx={{ mb: 1, fontWeight: 700 }}>
          Insights
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Ask questions about your clinic data in plain language. I&rsquo;ll query the database
          and show results as text, tables, or charts.
        </Typography>
      </Paper>

     <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto', pb: 2, mx: 'auto', maxWidth: 900 }}>
        {messages.length === 0 && (
          <Box sx={{ textAlign: 'center', mt: 10, color: 'text.secondary' }}>
            <Typography variant="body2">Start by asking a question about your data.</Typography>
          </Box>
        )}
        {messages.map((msg) => (
          <Message key={msg.id} message={msg} />
        ))}
      </Box>
      <InputBox onAsk={handleAsk} loading={loading} />
    </Container>
  )
}

export default Chat