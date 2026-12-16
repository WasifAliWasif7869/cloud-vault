export default function JsonBlock({ value }: { value: unknown }) {
  return (
    <pre className="max-h-80 overflow-auto rounded-md border border-border bg-surface-1 p-3 font-mono text-xs/5 whitespace-pre-wrap text-foreground">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}
