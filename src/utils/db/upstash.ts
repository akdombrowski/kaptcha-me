import "server-only";

import { Redis } from "@upstash/redis";

const url = process.env.KAPTCHA_ME_DB_KV_REST_API_URL;
const token = process.env.KAPTCHA_ME_DB_KV_REST_API_TOKEN;
const redis = url && token ? new Redis({ url, token }) : Redis.fromEnv();

export default redis;
