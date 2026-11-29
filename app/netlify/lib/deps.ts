// Dependencies injected into every handler so tests can swap in fakes.
// Owner: backend-developer · Requirements: N3, N6
import { createEmailSender, type EmailSender } from "./email";
import { readEnv, type Env } from "./env";
import { serverLog, type Logger } from "./log";
import { blobsStore, type Store } from "./store";

export interface Deps {
  store: Store;
  email: EmailSender;
  env: Env;
  now: () => number;
  log: Logger;
  newId: () => string;
}

export function defaultDeps(): Deps {
  const env = readEnv();
  return {
    store: blobsStore(),
    email: createEmailSender(env, serverLog),
    env,
    now: () => Date.now(),
    log: serverLog,
    newId: () => crypto.randomUUID(),
  };
}
