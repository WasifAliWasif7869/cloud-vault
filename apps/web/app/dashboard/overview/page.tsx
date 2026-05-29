"use client";
import { useGetProfile } from "@/hooks/use-get-profile";
import React from "react";

export default function Overview() {
  const { data } = useGetProfile();
  return (
    <div className="section-wrapper">
      <h2 className="h2">Welcome back, {data?.user.name}</h2>
      <span className="description">
        18 files across My Uploads and Google Drive · 42.18 GB of 100.00 GB used
      </span>
    </div>
  );
}
