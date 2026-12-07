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
- Validate print geometry with `python3 src/test/print-layout.py`; real Chromium pagination and content bounds detect clipping that DOM-only tests cannot.

- Socioeconomic answers use stable zero-based option indices defined in one shared questionnaire; never reorder options, because stored answers and printed boxes depend on those indices.
- Save enrollments and socioeconomic answers atomically through the authenticated server function and invoker RPC; preserve the custom session bearer middleware and never include health in this transaction.

- Represent intentional blank print faces as empty A4 sheet elements and break only between sheet elements, never force recto/verso breaks; this preserves the specified page sequence without extra blanks.
