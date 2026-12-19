import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Divider,
  Drawer,
  Fab,
  IconButton,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import ChatIcon from '@mui/icons-material/Chat';
import CloseIcon from '@mui/icons-material/Close';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import SendIcon from '@mui/icons-material/Send';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { Link as RouterLink } from 'react-router-dom';
import { Product } from '@vendora/shared';
import { API_URL } from '../api/axiosClient';
import { useAppSelector } from '../store/hooks';
import { useAIStatus } from '../hooks/useAIStatus';
import formatCurrency from '../utils/formatCurrency';
import { getMediaUrl } from '../utils/mediaUrl';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  products?: Product[];
}

const STORAGE_KEY = 'vendora_ai_chat_history';
const MAX_CHARS = 500;

const ChatWidget: React.FC = () => {
  const { status: aiStatus } = useAIStatus();
  const user = useAppSelector((state) => state.auth.user);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ChatMessage[]) : [];
    } catch {
      return [];
    }
  });

  const fabRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // ignore storage quota errors
    }
  }, [messages]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      fabRef.current?.focus();
    }
  }, [open]);

  if (!aiStatus.search) {
    return null;
  }

  const handleClear = () => {
    setMessages([]);
    setError('');
    sessionStorage.removeItem(STORAGE_KEY);
  };

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || streaming) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed
    };
    const assistantId = `a-${Date.now()}`;
    const assistantPlaceholder: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: ''
    };

    const historyPayload = messages.slice(-10).map((m) => ({
      role: m.role,
      content: m.content
    }));

    setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);
    setInput('');
    setError('');
    setStreaming(true);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ message: trimmed, history: historyPayload })
      });

      if (!res.ok || !res.body) {
        throw new Error('Assistant is unavailable, try search.');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const frames = buffer.split('\n\n');
        buffer = frames.pop() || '';

        for (const frame of frames) {
          const lines = frame.split('\n');
          let eventName = 'message';
          let dataStr = '';
          for (const line of lines) {
            if (line.startsWith('event:')) eventName = line.slice(6).trim();
            if (line.startsWith('data:')) dataStr += line.slice(5).trim();
          }
          if (!dataStr) continue;

          try {
            const payload = JSON.parse(dataStr) as {
              text?: string;
              products?: Product[];
              message?: string;
            };
            if (eventName === 'chunk' && payload.text) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, content: m.content + payload.text } : m
                )
              );
            } else if (eventName === 'products' && payload.products) {
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantId ? { ...m, products: payload.products } : m))
              );
            } else if (eventName === 'error') {
              setError(payload.message || 'Assistant is unavailable, try search.');
            }
          } catch {
            // ignore malformed frame
          }
        }
      }
    } catch {
      setError('Assistant is unavailable, try search.');
      setMessages((prev) => prev.filter((m) => !(m.id === assistantId && !m.content)));
    } finally {
      setStreaming(false);
    }
  };

  return (
    <>
      <Tooltip title="Ask Shopping Assistant">
        <Fab
          ref={fabRef}
          color="primary"
          aria-label="Open shopping assistant"
          onClick={() => setOpen(true)}
          sx={{ position: 'fixed', bottom: 24, right: 24, zIndex: 1200 }}
        >
          <ChatIcon />
        </Fab>
      </Tooltip>

      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        PaperProps={{
          role: 'dialog',
          'aria-label': 'Vendora Shopping Assistant',
          sx: { width: { xs: '100%', sm: 420 }, display: 'flex', flexDirection: 'column' }
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}
        >
          <Stack direction="row" alignItems="center" gap={1}>
            <AutoAwesomeIcon color="primary" fontSize="small" />
            <Typography variant="h6" fontWeight={700}>
              Shopping Assistant
            </Typography>
          </Stack>
          <Stack direction="row" gap={0.5}>
            {user && messages.length > 0 && (
              <Tooltip title="Clear conversation">
                <IconButton
                  size="small"
                  aria-label="Clear conversation"
                  onClick={handleClear}
                  disabled={streaming}
                >
                  <DeleteSweepIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            <IconButton
              size="small"
              aria-label="Close shopping assistant"
              onClick={() => setOpen(false)}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Stack>
        </Stack>

        {!user ? (
          <Box sx={{ p: 3, textAlign: 'center', my: 'auto' }}>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
              Log in to chat with our AI Shopping Assistant
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Get personalized product recommendations from our catalog.
            </Typography>
            <Button
              component={RouterLink}
              to="/login"
              variant="contained"
              onClick={() => setOpen(false)}
            >
              Log In
            </Button>
          </Box>
        ) : (
          <>
            <Box
              sx={{ flex: 1, overflowY: 'auto', p: 2 }}
              aria-live="polite"
              aria-relevant="additions text"
            >
              {messages.length === 0 && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  Ask me anything like &quot;Something to keep my coffee hot under ₹1500&quot; or
                  &quot;Gift ideas for a runner&quot;.
                </Typography>
              )}

              <Stack spacing={2}>
                {messages.map((msg) => (
                  <Box
                    key={msg.id}
                    sx={{
                      alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                      maxWidth: '90%'
                    }}
                  >
                    <Paper
                      elevation={0}
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: msg.role === 'user' ? 'primary.main' : 'action.hover',
                        color: msg.role === 'user' ? 'primary.contrastText' : 'text.primary'
                      }}
                    >
                      <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                        {msg.content ||
                          (streaming && msg.role === 'assistant' ? 'Thinking...' : '')}
                      </Typography>
                    </Paper>

                    {msg.products && msg.products.length > 0 && (
                      <Stack spacing={1} sx={{ mt: 1 }}>
                        {msg.products.map((p) => (
                          <Card
                            key={p._id}
                            variant="outlined"
                            sx={{ display: 'flex', borderRadius: 2 }}
                          >
                            <CardMedia
                              component="img"
                              image={getMediaUrl(p.image)}
                              alt={p.name}
                              sx={{ width: 64, height: 64, objectFit: 'cover' }}
                            />
                            <CardContent
                              sx={{ py: 1, px: 1.5, '&:last-child': { pb: 1 }, flex: 1 }}
                            >
                              <Typography
                                variant="body2"
                                fontWeight={600}
                                component={RouterLink}
                                to={`/product/${p._id}`}
                                onClick={() => setOpen(false)}
                                sx={{ textDecoration: 'none', color: 'text.primary' }}
                              >
                                {p.name}
                              </Typography>
                              <Typography
                                variant="caption"
                                color="primary"
                                display="block"
                                fontWeight={700}
                              >
                                {formatCurrency(p.price)}
                              </Typography>
                            </CardContent>
                          </Card>
                        ))}
                      </Stack>
                    )}
                  </Box>
                ))}
                <div ref={listEndRef} />
              </Stack>

              {error && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  {error}
                </Alert>
              )}
            </Box>

            <Divider />
            <Box sx={{ p: 2 }}>
              <Stack direction="row" spacing={1} alignItems="flex-end">
                <TextField
                  inputRef={inputRef}
                  fullWidth
                  size="small"
                  placeholder="Ask about products..."
                  value={input}
                  onChange={(e) => setInput(e.target.value.slice(0, MAX_CHARS))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void handleSend();
                    }
                  }}
                  helperText={`${input.length}/${MAX_CHARS}`}
                  disabled={streaming}
                />
                <IconButton
                  color="primary"
                  aria-label="Send message"
                  onClick={() => void handleSend()}
                  disabled={streaming || !input.trim()}
                  sx={{ mb: 2.5 }}
                >
                  <SendIcon />
                </IconButton>
              </Stack>
            </Box>
          </>
        )}
      </Drawer>
    </>
  );
};

export default ChatWidget;
