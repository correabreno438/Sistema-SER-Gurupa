"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Header from "@/components/Header";

type ModalType = null | "loading" | "success" | "error" | "same";

export default function AtualizarPatologia() {
  const router = useRouter();
  const { id } = useParams();

  const [form, setForm] = useState<any>({
    tipo_amostra: "",
    data_coleta: "",
    cid_topografia: "",
    cid_morfologia: "",
    laudo: "",
  });

  const [original, setOriginal] = useState<any>(null);
  const [modal, setModal] = useState<ModalType>(null);

  // ================= BUSCAR PATOLOGIA =================
  useEffect(() => {
    fetch(`http://127.0.0.1:8000/api/patologia/paciente/${id}/`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        const dados = {
          tipo_amostra: data.tipo_amostra || "",
          data_coleta: data.data_coleta || "",
          cid_topografia: data.cid_topografia || "",
          cid_morfologia: data.cid_morfologia || "",
          laudo: data.laudo || "",
        };

        setForm(dados);
        setOriginal(dados);
      })
      .catch(() => setModal("error"));
  }, [id]);

  // ================= SALVAR =================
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
          `http://127.0.0.1:8000/api/patologia/${id}/`,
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
    <div className="min-h-screen bg-emerald-50">
      <Header />

      <div className="max-w-3xl mx-auto mt-8 bg-white rounded-xl shadow p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          🧪 Atualizar Patologia
        </h2>

        {/* TIPO AMOSTRA */}
        <div className="mb-3">
          <label className="font-semibold">Tipo Amostra</label>
          <input
            value={form.tipo_amostra}
            onChange={(e) =>
              setForm({ ...form, tipo_amostra: e.target.value })
            }
            className="w-full border rounded-lg p-2"
          />
        </div>

        {/* DATA COLETA */}
        <div className="mb-3">
          <label className="font-semibold">Data Coleta</label>
          <input
            type="date"
            value={form.data_coleta}
            onChange={(e) =>
              setForm({ ...form, data_coleta: e.target.value })
            }
            className="w-full border rounded-lg p-2"
          />
        </div>

        {/* CID TOPOGRAFIA (SELECT) */}
        <div className="mb-3">
          <label className="font-semibold">CID Topografia</label>
          <select
            value={form.cid_topografia}
            onChange={(e) =>
              setForm({ ...form, cid_topografia: e.target.value })
            }
            className="w-full border rounded-lg p-2 bg-white"
          >
            <option value="">Selecione o CID Topografia</option>
            <option value="C50">C50 – Mama</option>
                <option value="C34">C34 – Pulmão</option>
                <option value="C61">C61 – Próstata</option>
                <option value="C53">C53 – Colo do útero</option>
                <option value="C18">C18 – Cólon</option>
                <option value="C16">C16 – Estômago</option>
                <option value="C22">C22 – Fígado</option>
                <option value="C67">C67 – Bexiga</option>
                <option value="C71">C71 – Encéfalo</option>
          </select>
        </div>

        {/* CID MORFOLOGIA (SELECT) */}
        <div className="mb-3">
          <label className="font-semibold">CID Morfologia</label>
          <select
            value={form.cid_morfologia}
            onChange={(e) =>
              setForm({ ...form, cid_morfologia: e.target.value })
            }
            className="w-full border rounded-lg p-2 bg-white"
          >
            <option value="">Selecione o CID Morfologia</option>
            <option value="8140/3">8140/3 – Adenocarcinoma</option>
                <option value="8070/3">8070/3 – Carcinoma Escamoso</option>
                <option value="8500/3">8500/3 – Carcinoma Ductal</option>
                <option value="8720/3">8720/3 – Melanoma</option>
                <option value="9590/3">9590/3 – Linfoma</option>
          </select>
        </div>

        {/* LAUDO */}
        <div className="mb-4">
          <label className="font-semibold">Laudo</label>
          <textarea
            value={form.laudo}
            onChange={(e) =>
              setForm({ ...form, laudo: e.target.value })
            }
            className="w-full border rounded-lg p-2"
            rows={4}
          />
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
            className="bg-emerald-600 text-white px-6 py-2 rounded-lg
            hover:bg-emerald-700 active:scale-95 transition"
          >
            Salvar Alterações
          </button>
        </div>
      </div>

      {/* MODAL (IGUAL AO DE PACIENTE) */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 text-center w-80">
            {modal === "loading" && (
              <p className="animate-pulse">🔄 Atualizando patologia...</p>
            )}

            {modal === "success" && (
              <p className="text-green-600 font-semibold">
                ✔ Patologia atualizada com sucesso
              </p>
            )}

            {modal === "same" && (
              <p className="text-yellow-600 font-semibold">
                Os dados continuam os mesmos
              </p>
            )}

            {modal === "error" && (
              <p className="text-red-600 font-semibold">
                Erro ao atualizar patologia
              </p>
            )}

            {modal !== "loading" && (
              <button
                onClick={() =>
                  modal === "success"
                    ? router.push("/buscarPaciente")
                    : setModal(null)
                }
                className="mt-4 bg-emerald-700 text-white px-6 py-2 rounded-full"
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
