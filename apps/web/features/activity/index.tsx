"use client";
import ActivityContent from "./components/activity-content";
import Header from "./components/header";

export default function Activity() {
  return (
    <section className="section-container">
      <Header />
      <ActivityContent />
    </section>
  );
}
