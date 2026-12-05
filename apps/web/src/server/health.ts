import { Api } from "@sourdough/contracts";
import { createWebServerEnv } from "@sourdough/env/web";
import { createServerFn } from "@tanstack/react-start";
import { Duration, Effect } from "effect";
import { FetchHttpClient } from "effect/http";
import { HttpApiClient } from "effect/http-api";

export type ServerHealth = "ok" | "unreachable" | "not configured";

const healthTimeout = Duration.seconds(3);

const checkHealth = Effect.fn("checkHealth")(function* (serverUrl: string) {
  const client = yield* HttpApiClient.make(Api, { baseUrl: serverUrl });
  yield* client.health();
  return "ok" as const;
});

export const getServerHealth = createServerFn({ method: "GET" }).handler(
  (): Promise<ServerHealth> => {
    const { SERVER_URL } = createWebServerEnv();
    if (SERVER_URL === undefined) {
      return Promise.resolve("not configured");
    }
    return checkHealth(SERVER_URL).pipe(
      Effect.timeout(healthTimeout),
      Effect.orElseSucceed(() => "unreachable" as const),
      Effect.provide(FetchHttpClient.layer),
      Effect.runPromise
    );
  }
);
