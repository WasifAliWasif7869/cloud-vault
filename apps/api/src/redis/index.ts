import redis, { type RedisClientType } from "redis";
import { config } from "../config/index.js";
import { logger } from "../lib/logger.js";

export const redisClient: RedisClientType = redis.createClient({ url: config.redisUrl });

async function connectToRedis() {
  try {
    const pubClient = await redisClient.connect();
    const subClient = await redisClient.duplicate().connect();
    logger.info("Connected to Redis");
    return { pubClient, subClient };
  } catch (err) {
    logger.fatal({ err }, "Redis connection failed");
    process.exit(1);
  }
}

export default connectToRedis;
