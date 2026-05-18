import { Button } from "@/components/ui/button";

const BASE_BACKEND_URL = process.env.NEXT_PUBLIC_BASE_BACKEND_URL;
export default function Home() {
  return (
    <form action={`${BASE_BACKEND_URL}/auth/google`} method="POST">
      <Button type="submit">Login with Google</Button>
    </form>
  );
}
