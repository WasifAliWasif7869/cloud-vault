import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <form action={`/auth/sign-in`} method="POST">
      <Button type="submit">SIgn in</Button>
    </form>
  );
}
