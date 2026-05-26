// jobs/invoiceQueue.js
import { Queue } from 'bullmq';
import redisClient from '../utils/redisClient.js';

let invoiceQueue;
if (redisClient && redisClient.isConnected) {
  invoiceQueue = new Queue('invoiceQueue', { connection: redisClient });
} else {
  console.warn('Invoice queue disabled because Redis is not connected.');
  invoiceQueue = {
    add: async () => {
      console.warn('Skipped invoice queue add because Redis is unavailable.');
      return null;
    },
  };
}

export {
  invoiceQueue,
};
