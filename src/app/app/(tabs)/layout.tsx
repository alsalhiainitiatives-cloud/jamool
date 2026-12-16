import { AppNav } from "@/components/app/AppNav";

export default function TabsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <AppNav />
    </>
  );
}
