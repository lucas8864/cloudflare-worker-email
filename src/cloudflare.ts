import type { Env } from "./types";

export interface RoutingSyncResult {
  status: "synced" | "manual" | "error";
  ruleId: string | null;
  error: string | null;
}

interface CfRule {
  id: string;
  matchers?: Array<{ type?: string; field?: string; value?: string }>;
}

const MANUAL_MESSAGE =
  "未配置 CF_API_TOKEN / CF_ZONE_ID：地址已保存在本地，请在 Cloudflare Email Routing 中手动创建 Send to a Worker 规则。";

function configured(env: Env): boolean {
  return Boolean(env.CF_API_TOKEN && env.CF_ZONE_ID);
}

async function cfFetch(env: Env, path: string, init: RequestInit = {}): Promise<unknown> {
  const response = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
    ...init,
    headers: {
      "authorization": `Bearer ${env.CF_API_TOKEN}`,
      "content-type": "application/json",
      ...(init.headers || {})
    }
  });
  const data = await response.json().catch(() => null) as {
    success?: boolean;
    result?: unknown;
    errors?: Array<{ message?: string }>;
  } | null;
  if (!response.ok || !data?.success) {
    const message = data?.errors?.map((e) => e.message).filter(Boolean).join("; ")
      || `Cloudflare API HTTP ${response.status}`;
    throw new Error(message);
  }
  return data.result;
}

async function findRuleId(env: Env, address: string): Promise<string | null> {
  // Rules are paginated; walk pages until a literal matcher for this
  // address is found or the list ends.
  for (let page = 1; page <= 20; page++) {
    const rules = await cfFetch(
      env,
      `/zones/${env.CF_ZONE_ID}/email/routing/rules?page=${page}&per_page=50`
    ) as CfRule[];
    if (!Array.isArray(rules) || rules.length === 0) return null;
    const found = rules.find((rule) =>
      (rule.matchers || []).some((m) =>
        m.type === "literal" && m.field === "to" &&
        (m.value || "").toLowerCase() === address.toLowerCase()
      )
    );
    if (found) return found.id;
    if (rules.length < 50) return null;
  }
  return null;
}

/**
 * Create or update the Email Routing rule that sends mail for `address`
 * to this Worker. Without CF secrets the address is local-only and the
 * caller records a clear manual/pending status instead of pretending
 * the route exists.
 */
export async function syncRoutingRule(
  env: Env, address: string, enabled: boolean, knownRuleId: string | null
): Promise<RoutingSyncResult> {
  if (!configured(env)) {
    return { status: "manual", ruleId: knownRuleId, error: MANUAL_MESSAGE };
  }
  try {
    const body = {
      name: `webmail:${address}`,
      enabled,
      matchers: [{ type: "literal", field: "to", value: address }],
      actions: [{ type: "worker", value: [env.WORKER_NAME || "cloudflare-worker-email"] }]
    };
    const ruleId = knownRuleId || await findRuleId(env, address);
    if (ruleId) {
      await cfFetch(env, `/zones/${env.CF_ZONE_ID}/email/routing/rules/${ruleId}`, {
        method: "PUT", body: JSON.stringify(body)
      });
      return { status: "synced", ruleId, error: null };
    }
    const created = await cfFetch(env, `/zones/${env.CF_ZONE_ID}/email/routing/rules`, {
      method: "POST", body: JSON.stringify(body)
    }) as CfRule;
    return { status: "synced", ruleId: created.id, error: null };
  } catch (error) {
    return {
      status: "error",
      ruleId: knownRuleId,
      error: error instanceof Error ? error.message : "Cloudflare API sync failed"
    };
  }
}

export async function deleteRoutingRule(
  env: Env, address: string, knownRuleId: string | null
): Promise<RoutingSyncResult> {
  if (!configured(env)) {
    return { status: "manual", ruleId: null, error: MANUAL_MESSAGE };
  }
  try {
    const ruleId = knownRuleId || await findRuleId(env, address);
    if (ruleId) {
      await cfFetch(env, `/zones/${env.CF_ZONE_ID}/email/routing/rules/${ruleId}`, {
        method: "DELETE"
      });
    }
    return { status: "synced", ruleId: null, error: null };
  } catch (error) {
    return {
      status: "error",
      ruleId: knownRuleId,
      error: error instanceof Error ? error.message : "Cloudflare API delete failed"
    };
  }
}
