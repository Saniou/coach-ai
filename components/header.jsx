import Image from "next/image";
import Link from "next/link";
import HeaderAuth from "./header-auth";
import { checkUser } from "@/lib/checkUser";

export default async function Header() {
  await checkUser();

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/60 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between gap-3">
        <Link href="/" className="shrink-0" aria-label="SensAI home">
          <Image src="/logo1.png" width={800} height={500} alt="SensAI" priority className="h-10 w-auto object-contain" />
        </Link>
        <HeaderAuth />
      </div>
    </header>
  );
}
