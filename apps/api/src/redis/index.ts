import redis, { type RedisClientType } from "redis";

export const redisClient: RedisClientType = redis.createClient();

async function connectToRedis() {
  try {
    await redisClient.connect();
    console.log("Successfully Connected to Redis DB");
  } catch (err) {
    console.error("Redis Connect Failed", err);
    process.exit(1);
  }
}

export default connectToRedis;
