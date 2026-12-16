import { redirect } from "next/navigation";
import { HUB_TO_APP } from "@/lib/app-href";

// The app has no copy of the website's section landing page: the Library tab is the hub.
export default function Page() {
  redirect(HUB_TO_APP["achievements"]);
}
