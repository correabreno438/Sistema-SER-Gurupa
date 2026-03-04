"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";

export default function BuscarPaciente() {
  const router = useRouter();

  const [busca, setBusca] = useState("");
  const [dados, setDados] = useState<any>(null);
  const [modal, setModal] = useState<null | "loading" | "success" | "error">(null);

  const formatarBusca = (v: string) => {
    const n = v.replace(/\D/g, "");
    if (n.length <= 11) {
      return n
        .replace(/^(\d{3})(\d)/, "$1.$2")
        .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
        .replace(/\.(\d{3})(\d)/, ".$1-$2");
    }
    return n.slice(0, 15);
  };

  const buscarPaciente = async () => {
    if (!busca) return;
    setModal("loading");

    try {
      const res = await fetch(
        `http://127.0.0.1:8000/api/buscar-paciente/?busca=${busca.replace(/\D/g, "")}`
      );
      if (!res.ok) throw new Error();
      const data = await res.json();

      setTimeout(() => {
        setDados(data);
        setModal("success");
        setTimeout(() => setModal(null), 1800);
      }, 2000);
    } catch {
      setTimeout(() => {
        setModal("error");
        setTimeout(() => setModal(null), 1800);
      }, 2000);
    }
  };

  useEffect(() => {
    if (!busca) setDados(null);
  }, [busca]);

  return (
    <div className="min-h-screen bg-emerald-50">
      <Header />

      {/* BUSCA */}
      <div className="max-w-lg mx-auto mt-6 bg-white rounded-xl shadow p-4 flex gap-3">
        <input
          value={busca}
          onChange={(e) => setBusca(formatarBusca(e.target.value))}
          placeholder="CPF ou SUS"
          className="flex-1 border rounded-lg px-4 py-2 text-base"
        />
        <button
          onClick={buscarPaciente}
          className="bg-emerald-600 text-white px-6 rounded-lg
          hover:bg-emerald-700 active:scale-95 transition"
        >
          Buscar
        </button>
      </div>

      {dados && (
        <div className="max-w-4xl mx-auto mt-5 bg-white rounded-xl shadow p-6 text-[15px]">

          {/* DADOS PACIENTE */}
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-lg flex items-center gap-2">
              👤 Dados do Paciente
            </h3>
            <button
              onClick={() => {
                if (!dados?.paciente?.id) return;
                router.push(`/paciente/${dados.paciente.id}`);
              }}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg
              hover:bg-emerald-700 active:scale-95 transition"
            >
              ✏ Atualizar Dados
            </button>

          </div>

          <hr className="mb-3" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-2">
            <p><b>Nome:</b> {dados.paciente.nome}</p>
            <p><b>CPF:</b> {dados.paciente.cpf}</p>
            <p><b>SUS:</b> {dados.paciente.sus}</p>
            <p><b>Nascimento:</b> {dados.paciente.nascimento}</p>
            <p><b>Email:</b> {dados.paciente.email}</p>
            <p><b>Contato:</b> {dados.paciente.contato}</p>
            <p><b>CEP:</b> {dados.paciente.cep}</p>
            <p><b>Endereço:</b> {dados.paciente.endereco}, Nº {dados.paciente.numero}</p>
          </div>

          {/* PATOLOGIA */}
          <section className="mt-4">
            <h3 className="font-bold text-lg flex items-center gap-2">🧪 Patologia</h3>
            <hr className="my-2" />

            {dados.tem_patologia ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-2">
                  <p><b>Tipo Amostra:</b> {dados.patologia.tipo_amostra}</p>
                  <p><b>Data Coleta:</b> {dados.patologia.data_coleta}</p>
                  <p><b>CID Topografia:</b> {dados.patologia.cid_topografia}</p>
                  <p><b>CID Morfologia:</b> {dados.patologia.cid_morfologia}</p>
                  <p className="md:col-span-2"><b>Laudo:</b> {dados.patologia.laudo}</p>
                </div>

                <div className="flex justify-end mt-3">
                  <button
                    onClick={() =>
                      router.push(`/patologiaAtualizar/${dados.paciente.id}`)
                    }
                    className="bg-emerald-600 text-white px-4 py-2 rounded-lg
                    hover:bg-emerald-700 active:scale-95 transition"
                  >
                    ✏ Atualizar Patologia
                  </button>

                </div>
              </>
            ) : (
              <p className="italic text-gray-500">
                Paciente não possui cadastro de patologia.
              </p>
            )}
          </section>

          {/* ONCOLOGIA */}
<section className="mt-4">
  <h3 className="font-bold text-lg flex items-center gap-2">
    🎗 Oncologia
  </h3>
  <hr className="my-2" />

  {dados.tem_oncologia ? (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-2">
        <p><b>CID-O:</b> {dados.oncologia.cid_o}</p>
        <p><b>Tipo Câncer:</b> {dados.oncologia.tipo_cancer}</p>
        <p><b>Local Tumor:</b> {dados.oncologia.local_tumor}</p>
        <p><b>Estágio:</b> {dados.oncologia.estagio}</p>
        <p className="md:col-span-2">
          <b>Tratamento:</b> {dados.oncologia.tratamento}
        </p>
      </div>

      <div className="flex justify-end mt-3">
        <button
          onClick={() =>
            router.push(`/oncologiaAtualizar/${dados.paciente.id}`)
          }
          className="bg-pink-600 text-white px-4 py-2 rounded-lg
          hover:bg-pink-700 active:scale-95 transition"
        >
          ✏ Atualizar Oncologia
        </button>
      </div>
    </>
  ) : (
    <p className="italic text-gray-500">
      Paciente não possui cadastro oncológico.
    </p>
  )}
</section>


          {/* AÇÕES */}
          <div className="flex justify-center gap-4 mt-5">
            <button
              onClick={() => {
                if (!busca) return;
                window.open(
                  `http://127.0.0.1:8000/api/prontuario-pdf/?busca=${busca.replace(/\D/g, "")}`,
                  "_blank"
                );
              }}
              className="bg-gray-200 px-6 py-2 rounded-lg hover:bg-gray-300"
            >
              📄 Baixar PDF
            </button>


            <button
              onClick={() => {
                if (!busca) return;

                window.open(
                  `http://127.0.0.1:8000/api/prontuario-pdf/?busca=${busca.replace(/\D/g, "")}`,
                  "_blank"
                );
              }}
              className="bg-gray-200 px-6 py-2 rounded-lg hover:bg-gray-300"
            >
              🖨 Imprimir
            </button>

          </div>
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 text-center w-72 animate-pulse">
            {modal === "loading" && <p>🔄 Buscando paciente...</p>}
            {modal === "success" && <p className="text-green-600 font-semibold">✔ Paciente encontrado</p>}
            {modal === "error" && <p className="text-red-600 font-semibold">✖ Paciente não encontrado</p>}
          </div>
        </div>
      )}
    </div>
  );
}
