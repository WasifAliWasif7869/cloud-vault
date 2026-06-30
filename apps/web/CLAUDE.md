@AGENTS.md

## Comments

- Do not add comments to code unless the user explicitly asks for them.

## Architecture

- Prefer modular, self-contained components. A component should read what it needs from context, hooks, or shared state rather than receiving it through a long prop chain. Reach for `useFormContext`, query hooks, or local stores before adding another prop. Reserve props for things the parent genuinely needs to customize (variants, slots, identifiers).

## Feature Modularization

- A feature's `index.tsx` is a thin orchestrator: it wires layout and composes children. Push every distinct piece of UI, action, or event handler into its own file under a `components/` folder next to it — one component per file, named in kebab-case matching the export (e.g. one component each for the header, empty state, a clear/reset action button, a single list row, a list group). Don't let `index.tsx` accumulate inline subcomponents, status maps, or action handlers.
- Each extracted component is self-contained: it reads state and actions directly from the store/hooks/context. Pass props only for data the parent already owns (e.g. the row's `file`), identifiers, or presentational variants — never thread store actions or derived counts down as props.
- Co-locate per-feature config, constants, types, and status/style maps in a `lib/` folder within the feature, not inline in a component. Import shared visual tokens from there so multiple components stay in sync.
- An action button owns its own enablement/visibility: derive `disabled` (or return `null`) from the store inside the button component rather than gating it from the parent.
- Group a feature's `components/` into purpose-named subfolders (e.g. `header/`, `cta/`, `groups/`) once there's more than a handful. Keep leaf presentational pieces (a row, an icon, a progress bar) at the `components/` root.
- **Compose with children/slots, not render-prop functions or data-shuttling props.** Prefer a component that renders `{children}` in a slot over one that takes a `children: (item) => ReactNode` callback or rebuilds child UI from props. When rendering a list, let the mapping parent compose each item's CTA as real JSX children and pass identifiers straight to the leaf action component:

  ```tsx
  // Do this — the group owns its header and composes each row's CTA
  {completed.map((file) => (
    <UploadFile key={file.jobId} file={file}>
      <RemoveFileButton jobId={file.jobId} />
    </UploadFile>
  ))}

  // Not this — a generic wrapper that derives the header and calls children as a function
  <UploadGroup label="Completed" files={completed}>
    {(file) => <RemoveFileButton jobId={file.jobId} />}
  </UploadGroup>
  ```

  Reach for a shared wrapper only to carry styling/layout (e.g. a `UploadGroupHeader` that wraps `{children}` in a styled `<h3>`), never to abstract away the composition itself.
- Avoid `useEffect`. Most uses are wrong by default — they cause cascading renders and stale closures, and they smuggle imperative logic into the render lifecycle. Default to React/Next.js idioms instead:
  - **Derive during render** (or with `useMemo`) when a value can be computed from props/state. Don't mirror props into state via an effect.
  - **Handle in event handlers**: side effects that respond to a user action (clicks, submits, dialog open/close) belong in the handler, not a `useEffect` watching the state that changed.
  - **Use the platform**: `<Suspense>`, server components, `useTransition`, `useDeferredValue`, `useSyncExternalStore` for external subscriptions, and `useEffectEvent` for non-reactive logic inside an unavoidable effect.
  - **Keys for resets**: pass a `key` to remount a subtree when an identity changes, instead of writing an effect that resets state.
  - Effects are appropriate for actual synchronization with non-React systems (DOM measurements, subscriptions, timers). When you write one, it should have a meaningful cleanup. If it doesn't, you probably don't need the effect.

## Tailwind Conditional Classes

- Use `data-*` attributes to apply classes conditionally instead of `cn()` with inline ternaries or boolean expressions. Set the attribute to the value (or `undefined` to omit it), then target it with a Tailwind `data-*:` variant.

  ```tsx
  // Do this
  <Button
    data-active={isActive || undefined}
    className="text-muted data-active:text-foreground data-active:bg-muted"
  />

  // Not this
  <Button
    className={cn("text-muted", isActive && "text-foreground bg-muted")}
  />
  ```

  Setting the attribute to `undefined` when false ensures the attribute is omitted from the DOM entirely, keeping the HTML clean.

## Forms

- Build every form with `react-hook-form`'s `useForm`, validated by a zod schema (import from `zod/v4`) through `standardSchemaResolver` from `@hookform/resolvers/standard-schema`. Never hand-roll `onSubmit` handlers that read `FormData`.
- Define schemas in the feature's `schemas/` folder as `*.schema.ts`, exporting the schema plus an inferred `*FormValues` type (`z.infer<typeof schema>`).
- Wrap fields in `FormProvider` from `components/shared/form` — it renders the `<form>` element and provides `disabled` / `isPending` context. Pass `onSubmit={form.handleSubmit(onSubmit)}`.
- Use the shared field components instead of the core `Input`: `InputWithIcon` (`components/shared/input-with-icon`) registers the field from the form context and renders the label and validation error message. Every field must have a `label` and surface its error.
- Use `FormButton` (`components/shared/form-button`) for submit buttons — it disables until the form is dirty and shows a spinner while pending.

## React Query

- When invalidating queries inside a mutation's `onSuccess` (or anywhere else), always `await` the invalidation. Make the surrounding callback `async`. This ensures the mutation's `isPending` / `isSuccess` reflects the refetch as well, so any UI gated on it (modals, redirects, toasts) only proceeds once the cache has the fresh data.

  ```ts
  useMutation({
    mutationFn: ...,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["profile", "info"] });
    },
  });
  ```

  Not this:

  ```ts
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["profile", "info"] }); // fire-and-forget
  }
  ```
