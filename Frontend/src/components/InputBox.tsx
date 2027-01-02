import {
  Box,
  CircularProgress,
  IconButton,
  TextField,
  Tooltip,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import { useState } from 'react';

interface InputBoxProps {
  onAsk: (question: string) => void;
  loading: boolean;
  disabled?: boolean;
}

export default function InputBox({ onAsk, loading, disabled }: InputBoxProps) {
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || loading) return;
    onAsk(trimmed);
    setValue('');
  };

  return (
    <Box sx={{ position: 'sticky', bottom: 0, pt: 2, pb: 2, bgcolor: 'background.paper', borderTop: '1px solid', borderColor: 'divider' }}>
      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', gap: 1, maxWidth: 900, mx: 'auto', px: 2 }}>
        <TextField
          fullWidth
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Ask about your data (e.g. 'How many patients do we have?')"
          size="small"
          disabled={loading || disabled}
          sx={{ borderRadius: 2 }}
        />
        <Tooltip title="Send">
          <IconButton
            type="submit"
            disabled={loading || disabled || !value.trim()}
            sx={{ borderRadius: 2, bgcolor: 'primary.main', color: 'primary.contrastText', '&:hover': { bgcolor: 'primary.dark' } }}
          >
            {loading ? <CircularProgress size={20} thickness={3} /> : <SendIcon />}
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
}
