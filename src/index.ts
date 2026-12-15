import type { Env } from "./types";
import { fetchHandler } from "./fetch";
import { handleIncomingEmail } from "./email/handler";
import { purgeExpiredTrash } from "./trash";

export default {
  fetch: fetchHandler,

  async email(message: ForwardableEmailMessage, env: Env, ctx: ExecutionContext): Promise<void> {
    await handleIncomingEmail(message, env);
    ctx.waitUntil(purgeExpiredTrash(env).catch(() => {}));
  }
};
