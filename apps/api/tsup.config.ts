import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    migrate: "src/migrate.ts",
    setRole: "src/scripts/setRole.ts",
    seedPlayers: "src/scripts/seedPlayers.ts",
  },
  format: "esm",
  target: "node22",
  platform: "node",
  clean: true,
  noExternal: ["@idlerpg/shared"],
});
