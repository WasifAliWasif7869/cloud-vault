import FilesTable from "./components/files-table";
import Header from "./components/header";

export default function MyFiles() {
  return (
    <section className="section-container">
      <Header />
      <FilesTable />
    </section>
  );
}
