/// <reference types="react-scripts" />

export {};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (
        event: string,
        handler: (response: { error?: { description?: string } }) => void
      ) => void;
    };
  }
}
