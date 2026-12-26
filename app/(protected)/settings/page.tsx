import { requireOwner } from "@/lib/authorization";

export default async function Settings() {
  const user = await requireOwner();

  return (
    <div className="protected-page">
      <h1>Account Settings</h1>
      <p>Welcome, {user.name}</p>
      <p>Account ID: {user.accountId}</p>
      <p>Role: {user.role}</p>
    </div>
  );
}
