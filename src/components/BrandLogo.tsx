import Image from "next/image";
import Link from "next/link";
import logo from "../img/Logo_officiel_CVForge.png";

export default function BrandLogo() {
  return (
    <Link href="/" aria-label="CVForge - accueil" className="inline-flex items-center gap-2">
      <Image
        src={logo}
        alt="Logo CVForge"
        priority
        className="h-10 w-10 rounded-lg object-cover"
      />
      <span className="font-display text-xl font-bold">
        CV<span className="text-brand italic">Forge</span>
      </span>
    </Link>
  );
}
