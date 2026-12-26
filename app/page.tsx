/* import AppLayout from "./components/AppLayout";

export default function Page() {
  return (
    <AppLayout>
      <h1 className="text-xl font-bold text-[#1b457c]"></h1>
    </AppLayout>
  );
}
 */

import { redirect } from "next/navigation";

export default function Home() {
  redirect("/register");
}
