<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Product reads/writes go through the browser Supabase client in `src/lib/products.ts`; RLS (published-only for visitors, `has_role(admin)` for writes) is the security boundary; the public episode page alone uses a publishable-key server function for share metadata.
- The single admin is bootstrapped by a trigger on `auth.users`: the first account gets the admin role and every later sign-up is rejected — keep that trigger if auth changes.
- `/admin` is a client-only route (`ssr: false`) that renders its own login form instead of using an `_authenticated` layout, because the spec wants login at `/admin`.
- Search parsing lives in pure helpers in `src/lib/search.ts` / `src/lib/links.ts` with tests in `src/lib/search.test.ts`; change rules there, not in components.
- Which Amazon link a button opens is decided only by `pickAmazonLink` in `src/lib/country.ts` (tested in `country.test.ts`); the "Shop from" choice lives in `?country=` and is retained across public links, never in cookies or storage.
- Reels show only the video: `src/components/ReelEmbed.tsx` crops Instagram's cross-origin embed chrome with fixed header/footer offsets (measured constant across embed widths). Keep those offsets in that one component and re-measure if the embed ever shows or clips part of the video.

- Public pages share `components/site/SiteShell.tsx`; admin keeps its own login and layout so public navigation never changes admin access.
- Catalog reads live in `lib/catalog.ts`, browser-only saved episodes in `lib/my-list.ts`, and Amazon cart links in `lib/cart.ts`; these isolate public catalog data from private visitor preferences.
- Category rename/delete guards run in database triggers so all write paths preserve product assignments and require moving products before category deletion.
- ProductFeed appends keyed pages (6 reels or 12 photos); ReelEmbed only mounts an iframe near the viewport to avoid loading every video at once.
