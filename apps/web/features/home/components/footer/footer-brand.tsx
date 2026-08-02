import Logo from "@/components/icons/logo";

export default function FooterBrand() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2.5">
        <Logo className="size-7 shrink-0" />
        <span className="text-base tracking-tight text-foreground-strong">
          CloudVault
        </span>
      </div>
      <p className="max-w-xs text-sm text-pretty text-muted-foreground">
        One calm home for everything you keep.
      </p>
    </div>
  );
}
