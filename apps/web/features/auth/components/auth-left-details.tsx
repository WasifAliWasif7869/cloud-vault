import Logo from "@/components/icons/logo";
import Link from "@/components/shared/link";
import { ROUTES } from "@/lib/routes";

const data = [
  {
    label: "GB Free",
    value: "5 GB",
  },
  {
    label: "Per file",
    value: "1 GB",
  },
  {
    label: "Place",
    value: "1",
  },
];

export default function AuthLeftDetails() {
  return (
    <div className="basis-1/2 bg-auth-gradient p-10 pb-20 flex-col justify-between hidden md:flex">
      <div className="flex gap-4 items-center">
        <Logo className="size-10" />
        <Link href={ROUTES.HOME} variant="link" size="lg">
          Couldvault
        </Link>
      </div>
      <div className="flex flex-col gap-6 max-w-2/3">
        <h1 className="h1">
          Bring your Cloud and Uploads into one calm workspace.
        </h1>
        <span className="text-muted-foreground">
          A unified home for everything you keep — fast search, real previews,
          no clutter.
        </span>
        <div className="flex gap-4">
          {data.map((d) => (
            <div key={d.label} className="flex flex-col gap-2">
              <span className="h2">{d.value}</span>
              <span className="text-muted-foreground">{d.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
