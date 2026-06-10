@AGENTS.md

## Architecture

- Prefer modular, self-contained components. A component should read what it needs from context, hooks, or shared state rather than receiving it through a long prop chain. Reach for `useFormContext`, query hooks, or local stores before adding another prop. Reserve props for things the parent genuinely needs to customize (variants, slots, identifiers).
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
