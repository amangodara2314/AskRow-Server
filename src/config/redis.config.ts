import Redis from "ioredis";
import "dotenv/config";

const redisConnectionUrl = process.env.REDIS_URL || "";

console.log(redisConnectionUrl);

if (!redisConnectionUrl) {
  throw new Error("Redis connection url is missing");
}

const redis = new Redis(redisConnectionUrl, { maxRetriesPerRequest: null });

export default redis;
