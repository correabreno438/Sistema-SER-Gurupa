"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Header from "@/components/Header";

type ModalType = null | "loading" | "success" | "error" | "same";

export default function AtualizarOncologia() {
  const router = useRouter();
  const { id } = useParams();

  const [form, setForm] = useState<any>({
    cid_o: "",
    tipo_cancer: "",
    local_tumor: "",
    tipo_histologico: "",
    tratamento: "",
    status_tratamento: "",
    estagio: "",
  });

  const [original, setOriginal] = useState<any>(null);
  const [modal, setModal] = useState<ModalType>(null);

  /* ================= BUSCAR ONCOLOGIA ================= */
  useEffect(() => {
    fetch(`http://127.0.0.1:8000/api/oncologia/paciente/${id}/`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        const dados = {
          cid_o: data.cid_o || "",
          tipo_cancer: data.tipo_cancer || "",
          local_tumor: data.local_tumor || "",
          tipo_histologico: data.tipo_histologico || "",
          tratamento: data.tratamento || "",
          status_tratamento: data.status_tratamento || "",
          estagio: data.estagio || "",
        };

        setForm(dados);
        setOriginal(dados);
      })
      .catch(() => setModal("error"));
  }, [id]);

  /* ================= SALVAR ================= */
  const salvar = async () => {
    const iguais =
      JSON.stringify(form) === JSON.stringify(original);

    setModal("loading");

    setTimeout(async () => {
      if (iguais) {
        setModal("same");
        return;
      }

      try {
        const res = await fetch(
          `http://127.0.0.1:8000/api/oncologia/${id}/`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form),
          }
        );

        if (!res.ok) throw new Error();

        setModal("success");
      } catch {
        setModal("error");
      }
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-pink-50">
      <Header />

      <div className="max-w-3xl mx-auto mt-8 bg-white rounded-xl shadow p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          🎗 Atualizar Oncologia
        </h2>

        {/* CID-O */}
        <div className="mb-3">
          <label className="font-semibold">CID-O</label>
          <input
            value={form.cid_o}
            onChange={(e) =>
              setForm({ ...form, cid_o: e.target.value })
            }
            className="w-full border rounded-lg p-2"
            placeholder="Ex: C50.9"
          />
        </div>

        {/* TIPO DE CÂNCER */}
        <div className="mb-3">
          <label className="font-semibold">Tipo de Câncer</label>
          <input
            value={form.tipo_cancer}
            onChange={(e) =>
              setForm({ ...form, tipo_cancer: e.target.value })
            }
            className="w-full border rounded-lg p-2"
          />
        </div>

        {/* LOCAL DO TUMOR */}
        <div className="mb-3">
          <label className="font-semibold">Local do Tumor</label>
          <input
            value={form.local_tumor}
            onChange={(e) =>
              setForm({ ...form, local_tumor: e.target.value })
            }
            className="w-full border rounded-lg p-2"
          />
        </div>

        {/* TIPO HISTOLÓGICO */}
        <div className="mb-3">
          <label className="font-semibold">Tipo Histológico</label>
          <input
            value={form.tipo_histologico}
            onChange={(e) =>
              setForm({ ...form, tipo_histologico: e.target.value })
            }
            className="w-full border rounded-lg p-2"
          />
        </div>

        {/* TRATAMENTO */}
        <div className="mb-3">
          <label className="font-semibold">Tratamento</label>
          <input
            value={form.tratamento}
            onChange={(e) =>
              setForm({ ...form, tratamento: e.target.value })
            }
            className="w-full border rounded-lg p-2"
          />
        </div>

        {/* STATUS DO TRATAMENTO */}
        <div className="mb-3">
          <label className="font-semibold">Status do Tratamento</label>
          <select
            value={form.status_tratamento}
            onChange={(e) =>
              setForm({ ...form, status_tratamento: e.target.value })
            }
            className="w-full border rounded-lg p-2 bg-white"
          >
            <option value="">Selecione</option>
            <option value="em_andamento">Em andamento</option>
            <option value="concluido">Concluído</option>
            <option value="nao_iniciado">Não iniciado</option>
          </select>
        </div>

        {/* ESTÁGIO */}
        <div className="mb-4">
          <label className="font-semibold">Estágio</label>
          <select
            value={form.estagio}
            onChange={(e) =>
              setForm({ ...form, estagio: e.target.value })
            }
            className="w-full border rounded-lg p-2 bg-white"
          >
            <option value="">Selecione</option>
            <option value="I">I</option>
            <option value="II">II</option>
            <option value="III">III</option>
            <option value="IV">IV</option>
          </select>
        </div>

        {/* BOTÕES */}
        <div className="flex justify-end gap-4">
          <button
            onClick={() => router.back()}
            className="px-6 py-2 rounded-lg border hover:bg-gray-100 transition"
          >
            Cancelar
          </button>

          <button
            onClick={salvar}
            className="bg-pink-600 text-white px-6 py-2 rounded-lg
            hover:bg-pink-700 active:scale-95 transition"
          >
            Salvar Alterações
          </button>
        </div>
      </div>

      {/* MODAL (IGUAL AO DE PACIENTE E PATOLOGIA) */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 text-center w-80">
            {modal === "loading" && (
              <p className="animate-pulse">
                🔄 Atualizando oncologia...
              </p>
            )}

            {modal === "success" && (
              <p className="text-green-600 font-semibold">
                ✔ Oncologia atualizada com sucesso
              </p>
            )}

            {modal === "same" && (
              <p className="text-yellow-600 font-semibold">
                Os dados continuam os mesmos
              </p>
            )}

            {modal === "error" && (
              <p className="text-red-600 font-semibold">
                Erro ao atualizar oncologia
              </p>
            )}

            {modal !== "loading" && (
              <button
                onClick={() =>
                  modal === "success"
                    ? router.push("/buscarPaciente")
                    : setModal(null)
                }
                className="mt-4 bg-pink-600 text-white px-6 py-2 rounded-full"
              >
                OK
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
