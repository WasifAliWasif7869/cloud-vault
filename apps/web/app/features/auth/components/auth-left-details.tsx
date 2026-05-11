import Logo from "@/components/icons/logo";
import Link from "@/components/shared/link";

import React from "react";

export default function AuthLeftDetails() {
  return (
    <div className="basis-1/2 bg-auth-gradient p-10">
      <Logo className="size-10" />
      <Link href="/" variant="link" size="lg">
        DataNest
      </Link>
    </div>
  );
}
