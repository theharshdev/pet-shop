import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata = {
  title: "Owner Dashboard — Pawhaus India",
  description:
    "Manage Pawhaus products, journal posts, registered users, UPI orders, appointments, and inquiries.",
};

export default function AdminPage() {
  return <AdminDashboard />;
}
