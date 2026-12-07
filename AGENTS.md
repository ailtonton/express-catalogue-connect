<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Application rules
- Use TanStack leaf routes for institutional sections and a shared header/footer in the root route, so navigation and metadata stay consistent.
- Catalogue products live in the Cloud `products` table, read in the browser via `src/lib/catalog.ts`; never silently substitute the static `src/data/products.ts` when the database read fails, because that shows visitors an outdated catalogue.
- Product categories live in `product_categories` with admin-only writes; products reference stable category IDs and database triggers synchronize labels on assignment and rename, so category edits cannot orphan products or leave stale names. Browser queries use shared category fallback data, and catalogue category selection is URL state.
- Product photos sit in the private `product-images` bucket (public buckets are blocked by workspace policy); direct storage reads and all writes require the `admin` role, while visitors receive images only through the server proxy that verifies each path belongs to an active product/slide or a public catalogue/gallery row. The first registered account becomes admin via trigger.
- Commercial forms store every submission in the Cloud `commercial_leads` table through a server function (service-role insert, no anon policy, zod re-validation server-side) and then hand the visitor to WhatsApp with the message pre-written; never claim a message was sent automatically, because a browser can only pre-fill `wa.me` and the visitor still presses send there.
- The contact-page map uses Google's keyless embed (`maps.google.com/maps?q=<address>&output=embed`) instead of an API-key embed, because a managed browser key is referrer-restricted to Lovable hosts and the site is served from a custom domain; keep the address as the single source of truth in `src/lib/site-meta.ts`.
- The "Catálogos" menu item stays visually highlighted (brand yellow, extra-bold) in header and mobile navigation, so the catalogue section is never hidden behind a plain link.
- The product chatbot uses a server-only Gemini connector and an AI SDK streaming route; read active products with an anonymous publishable client, never an admin client, so replies use only public catalogue data. Chat messages stay in session memory, with no persistence.
- Every text size on the site derives from the `--type-scale` variable in `src/styles.css`: stylesheet sizes are written as `calc(<base>px * var(--type-scale))` and the Tailwind `--text-*` theme tokens are redefined the same way, so one variable resizes the whole site. Never add a plain px `font-size` or an arbitrary `text-[Npx]` class, or that text will stop following the scale.
