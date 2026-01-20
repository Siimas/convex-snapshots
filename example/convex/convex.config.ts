import { defineApp } from "convex/server";
import snapshots from "@siimas/convex-snapshots/convex.config.js";

const app = defineApp();
app.use(snapshots);

export default app;
