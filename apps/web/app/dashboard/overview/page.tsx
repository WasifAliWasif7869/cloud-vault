"use client";
import { Button } from "@/components/ui/button";
import { useGetProfile } from "@/hooks/use-get-profile";
import { ROUTES } from "@/lib/routes";
import { Plug, Upload } from "lucide-react";
import NextLink from "next/link";

export default function Overview() {
  const { data } = useGetProfile();
  return (
    <div className="section-wrapper">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="h2">Welcome back, {data?.user.name}</h2>
          <span className="description">
            18 files across My Uploads and Google Drive · 42.18 GB of 100.00 GB
            used
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            nativeButton={false}
            render={<NextLink href={ROUTES.DASHBOARD_WORKSPACE_INTEGRATIONS} />}
          >
            <Plug />
            Integrations
          </Button>
          <Button variant="brand">
            <Upload />
            Upload file
          </Button>
        </div>
      </div>
    </div>
  );
}
