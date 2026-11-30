import { Array as Arr, Effect, Record, Schema } from "effect";
import type { Layer } from "effect";
import { Tool, Toolkit } from "effect/ai";

import type {
  AnyCapability,
  FailureOf,
  InputOf,
  OutputOf,
  RequirementsOf,
} from "./contract.ts";

const hasNoInputFields = ({ contract }: AnyCapability) =>
  Record.isEmptyReadonlyRecord(contract.input.fields);

// MCP rejects a tool whose parameters encode to an empty struct, so a
// capability with no input fields registers with `Tool.EmptyParams` instead.
const toolFor = (capability: AnyCapability) => {
  const { contract } = capability;

  return Tool.make(contract.name, {
    description: contract.description,
    failure: contract.failure,
    parameters: hasNoInputFields(capability)
      ? Tool.EmptyParams
      : contract.input,
    success: contract.output,
  })
    .annotate(Tool.Readonly, contract.annotations.readOnly)
    .annotate(Tool.Destructive, contract.annotations.destructive)
    .annotate(Tool.Idempotent, contract.annotations.idempotent)
    .annotate(Tool.OpenWorld, contract.annotations.openWorld);
};

type ToolOf<Cap extends AnyCapability> = Tool.Tool<
  Cap["contract"]["name"],
  {
    readonly failure: FailureOf<Cap>;
    readonly failureMode: "error";
    readonly parameters: InputOf<Cap>;
    readonly success: OutputOf<Cap>;
  }
>;

export type ToolsOf<Caps extends ReadonlyArray<AnyCapability>> = {
  readonly [Cap in Caps[number] as Cap["contract"]["name"]]: ToolOf<Cap>;
};

export interface ToolkitProjection<Caps extends ReadonlyArray<AnyCapability>> {
  readonly layer: Layer.Layer<
    Tool.HandlersFor<ToolsOf<Caps>>,
    never,
    RequirementsOf<Caps[number]>
  >;
  readonly toolkit: Toolkit.Toolkit<ToolsOf<Caps>>;
}

/**
 * Project capabilities onto an `effect/ai` toolkit. Serve it over MCP with
 * `McpServer.toolkit(projection.toolkit)` and provide `projection.layer`.
 */
export const toToolkit = <const Caps extends ReadonlyArray<AnyCapability>>(
  capabilities: Caps
): ToolkitProjection<Caps> => {
  const made: unknown = Toolkit.make(...Arr.map(capabilities, toolFor));
  const toolkit = made as Toolkit.Toolkit<ToolsOf<Caps>>;

  const layer = toolkit.toLayer(
    Effect.gen(function* buildHandlers() {
      const context = yield* Effect.context<RequirementsOf<Caps[number]>>();

      const handlers: Record<
        string,
        (
          parameters: unknown
        ) => Effect.Effect<unknown, FailureOf<Caps[number]>["Type"]>
      > = {};

      for (const capability of capabilities) {
        const run = capability.handler as (
          input: unknown
        ) => Effect.Effect<
          unknown,
          FailureOf<Caps[number]>["Type"],
          RequirementsOf<Caps[number]>
        >;

        const decodeInput = Schema.decodeUnknownEffect(
          capability.contract.input
        );

        handlers[capability.contract.name] = hasNoInputFields(capability)
          ? (parameters) =>
              decodeInput(parameters).pipe(
                Effect.orDie,
                Effect.flatMap(run),
                Effect.provideContext(context)
              )
          : (parameters) =>
              run(parameters).pipe(Effect.provideContext(context));
      }

      // oxlint-disable-next-line quality/no-chained-type-assertions -- projection boundary: the record keyed by capability names is HandlersFrom<ToolsOf<Caps>>.
      return handlers as unknown as Toolkit.HandlersFrom<ToolsOf<Caps>>;
    })
  );

  return { layer, toolkit };
};
