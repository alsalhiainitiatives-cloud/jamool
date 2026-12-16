import { redirect } from "next/navigation";
import { HUB_TO_APP } from "@/lib/app-href";

export default function Page() {
  redirect(HUB_TO_APP["noor/letters"]);
}
