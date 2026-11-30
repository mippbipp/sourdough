import {
  createFileRoute,
  lazyRouteComponent,
  notFound,
} from "@tanstack/react-router";

export const Route = createFileRoute("/lab")({
  beforeLoad: () => {
    if (import.meta.env.PROD) {
      // oxlint-disable-next-line typescript/only-throw-error -- TanStack Router signals a 404 by throwing notFound()
      throw notFound();
    }
  },
  component: import.meta.env.DEV
    ? lazyRouteComponent(() => import("../lab/motion-lab"), "MotionLab")
    : undefined,
  head: () => ({ meta: [{ title: "Motion lab" }] }),
});
