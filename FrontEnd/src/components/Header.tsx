// src/components/Header.tsx
import Image from "next/image";
import Link from "next/link";

export default function Header() {
  return (
    <header className="bg-gray-100 shadow-md">
      <div className="container mx-auto flex items-center p-4">
        {/* Logo + Texto clicáveis */}
        <Link href="/" className="flex items-center">
          <Image
            src="/image/icon casa de apoio.png"
            alt="Logo"
            width={70}
            height={70}
            className="object-contain"
          />
          <h1 className="ml-4 text-3xl md:text-4xl font-bold text-teal-700">
            SER GURUPÁ
          </h1>
        </Link>
      </div>
    </header>
  );
}
