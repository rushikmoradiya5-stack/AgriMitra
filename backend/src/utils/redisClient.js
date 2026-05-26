import Redis from "ioredis";

const hasRedisConfig = process.env.REDIS_HOST && process.env.REDIS_PORT;

const createStubRedis = () => {
  const stub = {
    isConnected: false,
    on: () => {},
    get: async () => null,
    setex: async () => null,
    del: async () => null,
    keys: async () => [],
  };
  return stub;
};

let redis;
if (hasRedisConfig) {
  redis = new Redis({
    host: process.env.REDIS_HOST,
    port: Number(process.env.REDIS_PORT),
    password: process.env.REDIS_PASSWORD || undefined,
    retryStrategy(times) {
      if (times >= 3) {
        return null; // stop retrying after a few attempts
      }
      return Math.min(times * 50, 2000);
    },
  });

  redis.isConnected = false;

  redis.on("connect", () => {
    redis.isConnected = true;
    console.log("Connected to Cloud Redis!");
  });

  redis.on("error", (err) => {
    redis.isConnected = false;
    console.error("Redis Connection Error:", err);
  });
} else {
  console.warn("Redis is disabled because REDIS_HOST or REDIS_PORT is not configured.");
  redis = createStubRedis();
}

export default redis;
