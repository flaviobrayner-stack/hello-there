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

- Enrollment deletion uses the existing authenticated transactional RPC; update local enrollment, document history and audit state only after its explicit success response, to preserve atomic deletion and the current session.

- Keep ESTADO PDF generation independent from ETEMJV markup, data mapping and styles; overlay the cleaned official vector template to preserve its geometry.
- Socioeconomic answers use stable zero-based option indices shared by the form and ESTADO PDF and persist through the existing authenticated atomic RPC; legacy missing rows load as empty answers.
- Call ticket numbering is one global, database-backed sequence shared by both colors, with idempotent authenticated creation; the public TV route reads only non-personal call fields and uses realtime plus bounded polling fallback.
