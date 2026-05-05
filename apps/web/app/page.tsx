import { Button } from "@/components/ui/button";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL
export default function Home() {

  return (
   <form action={`${BASE_URL}/auth/google`} method="POST">
    <Button type="submit">Login with Google</Button>
   </form>
  );
}
