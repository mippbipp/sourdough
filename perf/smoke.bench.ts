import { bench, web } from "@hona/strobe";

export default bench({
  cases: {
    freshProfileLoad: { launch: { until: "body *" }, primary: "launch.ready" },
    idleOneSecond: { primary: "main.work", run: ({ page }) => page.wait(1000) },
  },
  targets: { app: web({ url: "/" }) },
});
