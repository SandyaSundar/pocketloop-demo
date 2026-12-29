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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->
## Project structure

- Screens live in `src/features/<feature>/` (components, `types.ts`, `data/`); route files in `src/routes/` stay thin and only wire loader, URL state, session-dependent queries and head. Why: screens reuse these foundations.
- Components never call the backend directly; they receive typed data from `src/features/<feature>/data/*.repository.ts`. Public catalog reads go through `src/features/catalog/data/catalog.repository.ts`; order placement, cancelling and the live order through `src/features/orders/data/orders.repository.ts`. Why: one place maps database rows to screen models.
- Every money or state change (orders, pools, coins, budget, dineout share, shop scan/pack/restock) is a database function called with `supabase.rpc`; tables are read-only to the app. Why: rules are enforced once, on the server.
- Per-student data is fetched only with a session (`enabled: user !== null`, key includes the user id) and never in a route loader. Why: pages stay open to signed-out visitors and SSR has no student token.
- Shared UI goes in `src/components/common/`; icons are Material Symbols through `MaterialIcon`; colours and type scale are tokens in `src/styles.css`. Why: matches the Stitch source design.
- The AI assistant calls the model only from `src/lib/assistant.server.ts` through `/api/chat`; it reads the signed-in student's details from the server session; chat history is stored in the browser, one route per thread. Why: keeps the key and personal data server-side.
- Accounts use Lovable Auth hosted sign-in (`useAuth` in `src/features/account/auth-context.tsx` wraps the session); profile rows in `profiles` are keyed by the account id with no link to `auth.users`. Sign-in is optional: no student page is gated. Why: browsing stays open while orders and profiles belong to an account.
- Shopkeeper pages (`/shopkeeper*`) require an account linked to a shop in `pod_staff`, linked by `shop_claim(partner code)`; `useShopAccess` in `src/features/shopkeeper/session.ts` is the only gate. Why: shop access is decided by the database, not the browser.
