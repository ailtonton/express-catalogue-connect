
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Publishable browser configuration keeps external builds connected to the same Cloud backend.
const supabaseUrl = process.env["VITE_SUPABASE_URL"] ?? "https://iztwdvlpvxultykeanex.supabase.co";
const supabasePublishableKey =
  process.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ?? "sb_publishable_pjbVJUu0X_2LcP9D-QXEpg_AkYyPhHk";

export default defineConfig({
  vite: {
    define: {
      "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(supabaseUrl),
      "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify(supabasePublishableKey),
    },
  },
  tanstackStart: {
    server: { entry: "server" },
  },
  nitro: {
    preset: "node-server",
  },
});
