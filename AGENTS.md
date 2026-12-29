# Zasady pracy agentów – Portfolio v3.0

## Podział ról: autor ≠ recenzent
Każda zmiana w kodzie przechodzi przez **dwa niezależne etapy wykonywane przez osobnych subagentów**:

1. **Autor (Claude)** – subagent na modelu Claude (Antigravity, `model="inherit"` gdy główny agent działa na Claude) pisze kod dla jednego, wąsko określonego zadania z `task.md`.
2. **Recenzent (Google / Gemini)** – osobny subagent na modelu Google (`model="pro"`) robi review i **sam wprowadza poprawki**. Nie widzi rozumowania autora, dostaje tylko diff, zadanie i kryteria akceptacji.

Zasady:
- Autor nigdy nie recenzuje własnego kodu, a recenzent nie pisze nowych funkcji poza poprawkami.
- Główny agent (orkiestrator) koordynuje pracę, sam nie pisze kodu funkcji. Scala wyniki i aktualizuje `task.md`.
- Pętla: autor → recenzent (review + fix) → orkiestrator weryfikuje (build, testy, Lighthouse/axe). Jeśli coś nie przejdzie, zadanie wraca do autora (maks. 2 rundy, potem eskalacja do użytkownika).
- Recenzent zwraca raport: `APPROVED` / `FIXED` (lista poprawek) / `REJECTED` (powód).

## Git workflow (obowiązkowy dla każdego subagenta)
- **Jedno zadanie = jeden branch = jeden PR.** Branch odchodzi od aktualnego `master`. Nazewnictwo: `feat/<slug>`, `fix/<slug>`, `chore/<slug>`, `docs/<slug>`, `test/<slug>`, `ci/<slug>`, `refactor/<slug>`, `perf/<slug>`, `style/<slug>`.
- Subagenci pracujący równolegle mają osobny workspace (`workspace="share"` albo `"branch"`), żeby sobie nie nadpisywać plików.
- **Conventional Commits po angielsku**: `feat: add pipeline scroll rail`, `fix(a11y): restore focus ring on nav`, `chore(deps): bump gsap`. Małe, logiczne commity, tryb rozkazujący, bez kropki na końcu.
- Autor robi push brancha na GitHub (`origin`) i otwiera PR przez `gh pr create`. Opis PR: link do zadania z `task.md`, co zrobiono, jak przetestować, screenshot/GIF dla zmian wizualnych.
- Recenzent (Google) sprawdza diff PR i **swoje poprawki commituje na ten sam branch** (`fix(review): ...`), a raport `APPROVED` / `FIXED` / `REJECTED` dodaje jako komentarz w PR.
- Orkiestrator czeka na zielone CI (build, lint, testy E2E, axe, Lighthouse), potem robi **squash and merge do `master`** (`gh pr merge --squash --delete-branch`). Tytuł squasha też w formacie Conventional Commits.
- Zakazy: brak force-pusha na `master`, brak bezpośrednich commitów na `master`, brak commitowania sekretów i plików `.env`.
- **Cały kod, komentarze, nazwy, commity i PR-y piszemy po angielsku.** Treści na stronie są w PL i EN (i18n), a z użytkownikiem rozmawiamy po polsku.

## Checklista recenzenta
- RWD / Mobile-first: świetny wygląd na telefonie pionowo (360–430 px), poziomo, tablecie i desktopie; brak poziomego przewijania (`overflow-x`), cele dotykowe ≥ 44×44 px, czytelna typografia (`clamp()`), płynne działanie animacji i karuzeli na dotyku.
- Dostępność: WCAG 2.2 AA, semantyka, klawiatura, focus, kontrast, alt, aria.
- Animacje: tylko `transform`/`opacity`, respektują `prefers-reduced-motion` i przełącznik „wyłącz animacje”.
- Wydajność: brak layout thrashingu, lazy-loading, obrazy AVIF/WebP.
- SEO: meta, OG, JSON-LD, hreflang.
- i18n: każdy tekst w PL i EN, nic nie jest wpisane na sztywno.
- Zgodność treści z `knowledge.md`: tytuł **inż.**, nie M.Eng; magisterka jest w trakcie.

## Ogólne
- Nie zaczynać kodu, dopóki użytkownik nie napisze „zaczynamy pisać”.
- Pomysły i zmiany zakresu muszą zostać zaakceptowane przez użytkownika w `ideas.md`.
- Komunikacja z użytkownikiem po polsku.
