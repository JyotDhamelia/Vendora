import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { ProductDraftOutput } from '@vendora/shared';
import axiosClient from '../api/axiosClient';

interface AIDescriptionDialogProps {
  open: boolean;
  onClose: () => void;
  currentCategory?: string;
  imageFile?: File | null;
  imageUrl?: string;
  onApplyFields: (fields: {
    name?: string;
    description?: string;
    category?: string;
  }) => void;
}

const AIDescriptionDialog: React.FC<AIDescriptionDialogProps> = ({
  open,
  onClose,
  currentCategory,
  imageFile,
  imageUrl,
  onApplyFields
}) => {
  const [keywords, setKeywords] = useState('');
  const [tone, setTone] = useState<'professional' | 'friendly' | 'premium'>('professional');
  const [regenerateInstruction, setRegenerateInstruction] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState<ProductDraftOutput | null>(null);

  const handleGenerate = async (isRegenerate = false) => {
    if (!keywords.trim()) {
      setError('Please enter a few keywords or notes about your product.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('keywords', keywords.trim());
      formData.append('tone', tone);
      if (currentCategory) formData.append('category', currentCategory);
      if (isRegenerate && regenerateInstruction.trim()) {
        formData.append('regenerateInstruction', regenerateInstruction.trim());
      }
      if (imageFile) {
        formData.append('image', imageFile);
      } else if (imageUrl && imageUrl.startsWith('https://')) {
        formData.append('imageUrl', imageUrl);
      }

      const { data } = await axiosClient.post<{ draft: ProductDraftOutput }>(
        '/api/ai/product-draft',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      setDraft(data.draft);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'AI description generator is unavailable right now. Please fill in the fields manually.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const formatFullDescription = (d: ProductDraftOutput): string => {
    const bullets = d.features.map((f) => `• ${f}`).join('\n');
    const tagsLine = d.tags.length > 0 ? `\n\nTags: ${d.tags.join(', ')}` : '';
    return `${d.shortDescription}\n\n${d.description}\n\nKey Features:\n${bullets}${tagsLine}`;
  };

  const handleApplyAll = () => {
    if (!draft) return;
    onApplyFields({
      name: draft.title,
      description: formatFullDescription(draft),
      ...(draft.suggestedCategory ? { category: draft.suggestedCategory } : {})
    });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <AutoAwesomeIcon color="primary" fontSize="small" />
        Generate Product Details with AI
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <TextField
            label="Keywords or rough notes"
            placeholder="e.g., Stainless steel insulated water bottle 750ml, matte black, leak-proof, keeps cold 24h"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value.slice(0, 1000))}
            multiline
            rows={3}
            fullWidth
            required
            helperText={`${keywords.length}/1000 characters`}
          />

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              select
              label="Tone"
              value={tone}
              onChange={(e) =>
                setTone(e.target.value as 'professional' | 'friendly' | 'premium')
              }
              sx={{ minWidth: 180 }}
            >
              <MenuItem value="professional">Professional</MenuItem>
              <MenuItem value="friendly">Friendly</MenuItem>
              <MenuItem value="premium">Premium</MenuItem>
            </TextField>

            {draft && (
              <TextField
                label="Regenerate instruction (optional)"
                placeholder="e.g., make it shorter"
                value={regenerateInstruction}
                onChange={(e) => setRegenerateInstruction(e.target.value.slice(0, 200))}
                fullWidth
              />
            )}
          </Stack>

          <Stack direction="row" spacing={1.5} alignItems="center">
            <Button
              variant="contained"
              onClick={() => handleGenerate(false)}
              disabled={loading || !keywords.trim()}
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <AutoAwesomeIcon />}
            >
              {loading ? 'Generating...' : draft ? 'Generate Again' : 'Generate Draft'}
            </Button>
            {draft && (
              <Button
                variant="outlined"
                onClick={() => handleGenerate(true)}
                disabled={loading || !regenerateInstruction.trim()}
              >
                Apply Revision
              </Button>
            )}
          </Stack>

          {error && <Alert severity="error">{error}</Alert>}

          {draft && (
            <Box sx={{ mt: 1 }}>
              <Alert severity="info" sx={{ mb: 2 }}>
                AI draft, please review before publishing.
              </Alert>

              <Stack spacing={2}>
                <Box>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="caption" fontWeight={700} color="text.secondary">
                      TITLE
                    </Typography>
                    <Button
                      size="small"
                      onClick={() => onApplyFields({ name: draft.title })}
                    >
                      Apply
                    </Button>
                  </Stack>
                  <Typography variant="subtitle1" fontWeight={600}>
                    {draft.title}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="caption" fontWeight={700} color="text.secondary">
                      DESCRIPTION & FEATURES
                    </Typography>
                    <Button
                      size="small"
                      onClick={() =>
                        onApplyFields({ description: formatFullDescription(draft) })
                      }
                    >
                      Apply
                    </Button>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {draft.shortDescription}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    {draft.description}
                  </Typography>
                  <Box component="ul" sx={{ m: 0, pl: 2.5, mb: 1 }}>
                    {draft.features.map((f, idx) => (
                      <Typography component="li" variant="body2" key={idx}>
                        {f}
                      </Typography>
                    ))}
                  </Box>
                  <Stack direction="row" flexWrap="wrap" gap={0.75}>
                    {draft.tags.map((tag, idx) => (
                      <Chip key={idx} label={tag} size="small" variant="outlined" />
                    ))}
                  </Stack>
                </Box>

                {draft.suggestedCategory && (
                  <>
                    <Divider />
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Box>
                        <Typography variant="caption" fontWeight={700} color="text.secondary">
                          SUGGESTED CATEGORY
                        </Typography>
                        <Typography variant="body2">{draft.suggestedCategory}</Typography>
                      </Box>
                      <Button
                        size="small"
                        onClick={() =>
                          onApplyFields({ category: draft.suggestedCategory || undefined })
                        }
                      >
                        Apply
                      </Button>
                    </Stack>
                  </>
                )}
              </Stack>
            </Box>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        {draft && (
          <Button variant="contained" onClick={handleApplyAll}>
            Apply All
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default AIDescriptionDialog;

