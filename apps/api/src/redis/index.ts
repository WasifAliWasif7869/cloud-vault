import redis, { type RedisClientType } from "redis";
import { config } from "../config/index.js";

export const redisClient: RedisClientType = redis.createClient({
  socket: { host: config.redisHost, port: config.redisPort },
});

async function connectToRedis() {
  try {
    const pubClient = await redisClient.connect();
    const subClient = await redisClient.duplicate().connect();
    console.log("Successfully Connected to Redis DB");
    return { pubClient, subClient };
  } catch (err) {
    console.error("Redis Connect Failed", err);
    process.exit(1);
  }
}

export default connectToRedis;
