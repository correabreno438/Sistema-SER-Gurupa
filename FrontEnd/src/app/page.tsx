import Image from "next/image";
import Link from "next/link";
import Header from "../components/Header";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-200 to-cyan-100 flex flex-col">
      <Header />

      {/* Conteúdo principal */}
      <main className="flex flex-1 justify-center items-center">
        <div className="flex flex-col sm:flex-row items-center gap-12">
          {/* Ícone 1 -> link para Cadastro */}
          <Link href="/patologia" className="hover:scale-105 transition-transform">
            <Image
              src="/image/opção-1.png"
              alt="Buscar Usuário"
              width={180}
              height={180}
              className="object-contain cursor-pointer"
            />
          </Link>

          {/* Ícone 2 -> link para Cadastro Oncológico */}
          <Link href="/oncologia" className="hover:scale-105 transition-transform">
            <Image
              src="/image/opção-3.png"
              alt="Cadastro Oncológico"
              width={180}
              height={180}
              className="object-contain cursor-pointer"
            />
          </Link>

          {/* Ícone 3 -> link genérico (pode ajustar depois) */}
          <Link href="/buscarPaciente" className="hover:scale-105 transition-transform">
            <Image
              src="/image/opção-2.png"
              alt="Opção 3"
              width={180}
              height={180}
              className="object-contain cursor-pointer"
            />
          </Link>
        </div>
      </main>
    </div>
  );
}
