"use client";
import FilesMainContent from "./components/files-main-content";
import Header from "./components/header";

export default function MyFiles() {
  return (
    <section className="section-container">
      <Header />
      <FilesMainContent />
    </section>
  );
}
