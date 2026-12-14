import { AdminHome } from "@/components/app/admin/AdminHome";
import { PageGreeting } from "@/components/app/layouts/PageGreeting";

export default function AdminPage() {
  return (
    <>
      <PageGreeting
        name="Admin"
        subtitle="Gestiona todos los participantes de BFW y BFWeekend"
      />
      <AdminHome />
    </>
  );
}
