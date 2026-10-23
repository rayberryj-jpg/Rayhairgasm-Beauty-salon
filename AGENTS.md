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

## Project rules
- Public pages read all content through one server function (`getSiteContent`) so pages render fully on the server.
- Booking availability and booking creation live in database functions so double-bookings are blocked even under simultaneous requests.
- Owner dashboard lives under `/admin` behind sign-in; all edits go straight from the browser and are limited to the admin role by row-level security.
- Media bucket is private (public buckets blocked in this workspace); images are shown through signed links. Built-in sample photos are referenced as `asset:<key>`.
- The first account ever created becomes the admin.
