"use client";
import Header from "./components/header";
import OfflineFilesContent from "./components/offline-files-content";

export default function OfflineFiles() {
  return (
    <section className="section-container">
      <Header />
      <OfflineFilesContent />
    </section>
  );
}
