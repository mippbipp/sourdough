import { recommended } from "@effect/tsgo/oxlint-presets";
import nkzw from "@nkzw/oxlint-config/with-sorting";
import { defineConfig } from "oxlint";

const MANUAL_EFFECT_RUNNER_MESSAGE =
  "Write the test with `it.effect(...)` or `layer(...)(...)` from `@effect/vitest`.";

export default defineConfig({
  categories: {
    correctness: "error",
    nursery: "off",
    pedantic: "warn",
    perf: "error",
    restriction: "warn",
    style: "warn",
    suspicious: "warn",
  },
  env: {
    builtin: true,
  },
  extends: [recommended, nkzw],
  globals: {},
  ignorePatterns: [
    "*.gen.ts",
    "*_generated.ts",
    "_generated",
    ".agent/**",
    ".agents/**",
    ".claude/**",
    ".codex/**",
    ".continue/**",
    ".cursor/**",
    ".gemini/**",
    ".opencode/**",
    ".pi/**",
    ".roo/**",
    ".windsurf/**",
  ],
  jsPlugins: ["eslint-plugin-turbo", "@shadcn/lint"],
  options: {
    denyWarnings: true,
    reportUnusedDisableDirectives: "error",
    typeAware: true,
    typeCheck: true,
  },
  overrides: [
    {
      files: ["*.config.ts", "packages/env/src/*.ts", "tools/scripts/**/*.ts"],
      rules: {
        "node/no-process-env": "off",
      },
    },
    {
      files: ["*.config.ts"],
      rules: {
        "effecttsgo/prefer-effect-array": "off",
      },
    },
    {
      files: ["tools/scripts/**/*.ts"],
      rules: {
        "effecttsgo/global-console": "off",
        "effecttsgo/node-builtin-import": "off",
        "effecttsgo/prefer-effect-array": "off",
        "effecttsgo/prefer-effect-record": "off",
        "effecttsgo/prefer-effect-string": "off",
        "effecttsgo/process-env": "off",
        "eslint/no-console": "off",
        "node/no-sync": "off",
        "unicorn/no-process-exit": "off",
        "vitest/require-hook": "off",
      },
    },
    {
      files: ["apps/web/**/*.ts", "apps/web/**/*.tsx"],
      rules: {
        "effecttsgo/prefer-effect-array": "off",
        "effecttsgo/prefer-effect-record": "off",
        "effecttsgo/prefer-effect-string": "off",
      },
    },
    {
      files: ["**/convex/**/*.ts", "**/routes/**/*.tsx"],
      rules: {
        "unicorn/filename-case": ["error", { case: "camelCase" }],
      },
    },
    {
      files: ["**/convex/**/*.ts"],
      rules: {
        "effecttsgo/async-function": "off",
      },
    },
    {
      files: ["**/routes/**/*.tsx"],
      rules: {
        "effecttsgo/async-function": "off",
        "react/only-export-components": "off",
      },
    },
    {
      files: ["packages/ui/src/components/input-group.tsx"],
      rules: {
        "jsx-a11y/no-noninteractive-element-interactions": "off",
        "jsx-a11y/prefer-tag-over-role": "off",
      },
    },
    {
      files: ["packages/server/src/index.ts", "packages/server/src/bin.ts"],
      rules: {
        "effecttsgo/strict-effect-provide": "off",
        "vitest/require-hook": "off",
      },
    },
    {
      files: ["packages/capability/src/**/*.ts"],
      rules: {
        "effecttsgo/missing-pipeable-signature": "off",
      },
    },
    {
      files: ["**/*.{test,spec}.{ts,tsx,mts,cts,js,jsx,mjs,cjs}"],
      rules: {
        "eslint/no-restricted-properties": [
          "error",
          ...[
            "runCallback",
            "runCallbackWith",
            "runFork",
            "runForkWith",
            "runPromise",
            "runPromiseExit",
            "runPromiseExitWith",
            "runPromiseWith",
            "runSync",
            "runSyncExit",
            "runSyncExitWith",
            "runSyncWith",
          ].map((property) => ({
            message: MANUAL_EFFECT_RUNNER_MESSAGE,
            object: "Effect",
            property,
          })),
          {
            message: MANUAL_EFFECT_RUNNER_MESSAGE,
            object: "ManagedRuntime",
            property: "make",
          },
        ],
      },
    },
    {
      files: [
        "**/*.test.ts",
        "**/*.test.tsx",
        "**/test/**/*.ts",
        "**/test/**/*.tsx",
      ],
      rules: {
        "effecttsgo/missing-pipeable-signature": "off",
        "effecttsgo/strict-effect-provide": "off",
        "vitest/no-importing-vitest-globals": "off",
        "vitest/require-hook": "off",
      },
    },
    {
      files: ["packages/ui/test/**/*.ts", "packages/ui/test/**/*.tsx"],
      rules: {
        "effecttsgo/async-function": "off",
        "effecttsgo/prefer-effect-array": "off",
        "vitest/require-test-timeout": "off",
        // ui-sdk reads this global to turn development warnings into errors
        "eslint/no-underscore-dangle": [
          "error",
          { allow: ["_id", "__UI_SDK_STRICT__"] },
        ],
      },
    },
    {
      files: ["**/*.tsx"],
      rules: {
        "effecttsgo/global-timers": "off",
        "react/jsx-props-no-spreading": "off",
      },
    },
    {
      files: ["packages/ui/src/components/*.tsx"],
      rules: {
        "effecttsgo/strict-boolean-expressions": "off",
        "import/no-namespace": "off",
        "react/only-export-components": "off",
        "shadcn/no-arbitrary-values": "off",
        "shadcn/no-restyle": "off",
      },
    },
  ],
  plugins: [
    "unicorn",
    "typescript",
    "oxc",
    "eslint",
    "vitest",
    "jsx-a11y",
    "react",
    "node",
    "import",
  ],
  rules: {
    "effecttsgo/api-stability-leak": "off",
    "eslint/capitalized-comments": "off",
    "eslint/class-methods-use-this": "off",
    "eslint/func-names": "off",
    "eslint/func-style": "off",
    "eslint/id-length": "off",
    "eslint/max-classes-per-file": "off",
    "eslint/max-lines": "off",

    "eslint/max-lines-per-function": [
      "error",
      { max: 80, skipBlankLines: true, skipComments: true },
    ],

    "eslint/max-statements": "off",
    "eslint/new-cap": "off",
    "eslint/no-await-in-loop": "off",
    "eslint/no-duplicate-imports": [
      "error",
      {
        allowSeparateTypeImports: true,
      },
    ],
    "eslint/no-empty-function": "off",
    "eslint/no-inline-comments": "off",

    "eslint/no-magic-numbers": "off",
    "eslint/no-nested-ternary": "off",
    "eslint/no-ternary": "off",
    "eslint/no-undefined": "off",
    "eslint/no-use-before-define": "off",
    "eslint/no-void": "off",
    "eslint/no-warning-comments": [
      "error",
      { terms: ["@nocommit", "fixme", "xxx"] },
    ],
    "eslint/one-var": ["error", "never"],
    "eslint/sort-imports": "off",
    "eslint/sort-keys": "off",
    "oxc/no-async-await": "off",
    "oxc/no-optional-chaining": "off",
    "oxc/no-rest-spread-properties": "off",
    "react/react-in-jsx-scope": "off",
    "shadcn/no-arbitrary-values": ["error", { allow: ["layout"] }],
    "shadcn/no-inline-styles": "error",
    "shadcn/no-raw-colors": "error",
    "shadcn/no-restyle": ["error", { allow: ["layout"] }],
    "shadcn/no-unknown-classes": ["error", { allow: ["cn-*", "toaster"] }],
    "shadcn/require-static-classes": "error",
    "turbo/no-undeclared-env-vars": [
      "error",
      // Vite's built-in import.meta.env flags are compile-time constants, not env vars
      { allowList: ["^(DEV|PROD|SSR|MODE|BASE_URL)$"] },
    ],
    "unicorn/throw-new-error": "off",
    // Convex system field; the name is mandated by the backend API
    "eslint/no-underscore-dangle": ["error", { allow: ["_id"] }],

    "import/consistent-type-specifier-style": "off",
    "import/exports-last": "off",
    "import/group-exports": "off",
    "import/max-dependencies": "off",
    "import/no-default-export": "off",
    "import/no-named-export": "off",
    "import/no-nodejs-modules": "off",
    "import/no-relative-parent-imports": "off",
    "import/prefer-default-export": "off",

    "promise/prefer-await-to-then": "off",
    "react/forbid-component-props": "off",
    "react/jsx-filename-extension": ["error", { extensions: [".tsx"] }],
    "react/jsx-max-depth": "off",
    "react/jsx-no-literals": "off",

    "react/no-multi-comp": "off",
    "typescript/explicit-function-return-type": "off",
    "typescript/explicit-module-boundary-types": "off",
    "typescript/no-confusing-void-expression": "off",
    "typescript/no-unsafe-type-assertion": "off",
    "typescript/prefer-readonly-parameter-types": "off",
    "typescript/promise-function-async": "off",

    "unicorn/no-array-callback-reference": "off",
    "unicorn/no-array-method-this-argument": "off",

    "unicorn/no-nested-ternary": "off",
    "unicorn/no-null": "off",
  },
  settings: {
    "jsx-a11y": {
      attributes: {},
      components: {},
      polymorphicPropName: "as",
    },
    react: {
      formComponents: [],
      linkComponents: [],
    },
    vitest: {
      typecheck: false,
    },
  },
});
