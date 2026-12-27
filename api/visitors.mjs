import { handleVisitors, redisStore } from './_visitors.mjs';

const handle = (request) => handleVisitors(request, redisStore(process.env));

export const GET = handle;
export const POST = handle;
