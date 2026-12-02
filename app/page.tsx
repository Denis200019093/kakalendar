import { createClient } from "@/lib/supabase/server";
import Login from "@/components/Login";
import Tracker from "@/components/Tracker";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return <Login />;
  return <Tracker email={user.email ?? "?"} />;
}
