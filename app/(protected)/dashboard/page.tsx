import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Dashboard() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const { id, name, email, accountId, role } = session.user;

  return (
    <div className="protected-page">
      <h1>Dashboard</h1>
      <p>Welcome to InvoicePilot</p>
      <p>Email: {email}</p>
      <p>User ID: {id}</p>
      <p>Account ID: {accountId}</p>
      <p>Role: {role}</p>
    </div>
  );
}
