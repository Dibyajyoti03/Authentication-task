import dotenv from 'dotenv';
import app from './app';

dotenv.config();

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode`);
  console.log(`👉 API Endpoint: http://localhost:${PORT}/api/v1`);
  console.log(`📚 API Docs:     http://localhost:${PORT}/api-docs`);
  console.log(`=========================================`);
});

process.on('unhandledRejection', (err: any) => {
  console.error('Unhandled Rejection! Shutting down...', err);
  server.close(() => {
    process.exit(1);
  });
});

process.on('uncaughtException', (err: any) => {
  console.error('Uncaught Exception! Shutting down...', err);
  server.close(() => {
    process.exit(1);
  });
});
