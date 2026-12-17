import { useEffect, useState } from 'react';
import { AIStatusResponse } from '@vendora/shared';
import axiosClient from '../api/axiosClient';

const DEFAULT_STATUS: AIStatusResponse = {
  enabled: false,
  search: false,
  reviewSummary: false,
  description: false,
  analytics: false
};

let cachedStatus: AIStatusResponse | null = null;
let inFlightPromise: Promise<AIStatusResponse> | null = null;

async function fetchAIStatus(): Promise<AIStatusResponse> {
  if (cachedStatus) return cachedStatus;
  if (!inFlightPromise) {
    inFlightPromise = axiosClient
      .get<AIStatusResponse>('/api/ai/status')
      .then((res) => {
        cachedStatus = res.data;
        return res.data;
      })
      .catch(() => DEFAULT_STATUS)
      .finally(() => {
        inFlightPromise = null;
      });
  }
  return inFlightPromise;
}

export function useAIStatus(): { status: AIStatusResponse; loaded: boolean } {
  const [status, setStatus] = useState<AIStatusResponse>(cachedStatus || DEFAULT_STATUS);
  const [loaded, setLoaded] = useState<boolean>(Boolean(cachedStatus));

  useEffect(() => {
    let active = true;
    fetchAIStatus().then((data) => {
      if (active) {
        setStatus(data);
        setLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return { status, loaded };
}

