"use client";

import Header from "./components/header";
import { useGetDocuments } from "./hooks/use-get-documents";

export default function MyFiles() {
  const { data, isPending } = useGetDocuments();
  console.log(data?.data, isPending);
  return (
    <section className="section-container">
      <Header />
      <div className="p-2">this is the content</div>
    </section>
  );
}
