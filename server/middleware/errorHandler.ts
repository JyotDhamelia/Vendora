import { Request, Response, NextFunction } from 'express';
import multer from 'multer';

interface HttpError extends Error {
  statusCode?: number;
}

const errorHandler = (err: HttpError, req: Request, res: Response, _next: NextFunction): void => {
  console.error('Global error handler:', err);

  if (err instanceof multer.MulterError) {
    res.status(400).json({
      message: 'File upload error',
      error: err.message
    });
    return;
  }

  if (err.name === 'ValidationError') {
    res.status(400).json({
      message: 'Validation error',
      error: err.message
    });
    return;
  }

  if (err.name === 'CastError') {
    res.status(400).json({
      message: 'Invalid identifier format',
      error: err.message
    });
    return;
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV !== 'production' ? { stack: err.stack } : {})
  });
};

export default errorHandler;
