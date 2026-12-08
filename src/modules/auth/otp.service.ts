import redis from "../../config/redis.config.js";
import REDIS_KEYS from "../../constants/redis-keys.js";
import { AppError } from "../../errors/app.error.js";
import { ConflictError } from "../../errors/conflict.error.js";
import { NotFoundError } from "../../errors/not-found.error.js";
import { RateLimitError } from "../../errors/rate-limit.error.js";
import { generateOtp, hashOtp } from "../../utils/otp.js";

function positiveIntegerEnv(name: string, fallback: number): number {
  const value = Number(process.env[name] ?? fallback);

  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }

  return value;
}

const OTP_MAX_SENDS_PER_HOUR = positiveIntegerEnv("OTP_MAX_SENDS_PER_HOUR", 5);
const OTP_RETRY_COOLDOWN_SECONDS = positiveIntegerEnv("OTP_RETRY_COOLDOWN", 60);
const OTP_TTL_SECONDS = positiveIntegerEnv("OTP_TTL_MINUTES", 60) * 60;
const OTP_MAX_VERIFY_ATTEMPTS = positiveIntegerEnv(
  "OTP_MAX_VERIFY_ATTEMPTS",
  5,
);

const VERIFY_OTP_LUA_SCRIPT = `
  local values = redis.call("HMGET", KEYS[1], "otpHash", "attempts")
  local storedHash = values[1]

  if not storedHash then
    return -1
  end

  local attempts = tonumber(values[2]) or 0
  local maxAttempts = tonumber(ARGV[2])

  if attempts >= maxAttempts then
    redis.call("DEL", KEYS[1])
    return -2
  end

  if storedHash == ARGV[1] then
    redis.call("DEL", KEYS[1])
    return 1
  end

  attempts = redis.call("HINCRBY",KEYS[1],"attempts",1)

  if attempts >= maxAttempts then
    redis.call("DEL", KEYS[1])
    return -2
  end

  return 0
`;

async function issueOtp(email: string) {
  const otpCooldownKey = REDIS_KEYS.otpCooldown(email);
  const acquired = await redis.set(
    otpCooldownKey,
    "1",
    "EX",
    OTP_RETRY_COOLDOWN_SECONDS,
    "NX",
  );
  if (!acquired) {
    const ttl = await redis.ttl(otpCooldownKey);
    throw new AppError(`Cannot send otp before ${ttl} seconds`, 429);
  }

  const otpSentCountKey = REDIS_KEYS.otpSentCount(email);
  const res = await redis
    .multi()
    .incr(otpSentCountKey)
    .expire(otpSentCountKey, 3600, "NX")
    .exec();

  const incrementResult = res?.[0];

  if (!incrementResult || incrementResult[0]) {
    throw new AppError("Unable to set otp sent count", 400);
  }

  const otpSentCount = incrementResult[1];

  if (typeof otpSentCount !== "number") {
    throw new AppError("Unable to set otp sent count", 400);
  }

  if (otpSentCount > OTP_MAX_SENDS_PER_HOUR) {
    throw new AppError("Too many requests. Please try again later", 429);
  }

  const otp = generateOtp().toString();
  const otpHash = hashOtp(email, otp);
  const otpKey = REDIS_KEYS.otpKey(email);
  await redis
    .multi()
    .del(otpKey)
    .hset(otpKey, { otpHash, attempts: 0 })
    .expire(otpKey, OTP_TTL_SECONDS)
    .exec();

  return { otp, otpHash };
}

async function verifyOtp(email: string, otp: string) {
  const otpHash = hashOtp(email, otp);
  const otpKey = REDIS_KEYS.otpKey(email);

  const result = await redis.eval(
    VERIFY_OTP_LUA_SCRIPT,
    1,
    otpKey,
    otpHash,
    OTP_MAX_VERIFY_ATTEMPTS,
  );

  if (typeof result !== "number") {
    throw new Error("Unexpected Redis response");
  }

  if (result === 1) {
    return { verified: true, message: "Otp verified successfully" };
  }

  if (result === -2) {
    throw new RateLimitError(
      "Too many incorrect attempts. Please request a new otp",
    );
  } else if (result === 0) {
    throw new ConflictError("Incorrect otp. Please try again");
  } else {
    throw new NotFoundError(
      "Otp not found or expired. Please request a new otp",
    );
  }
}

export default {
  issueOtp,
  verifyOtp,
};
