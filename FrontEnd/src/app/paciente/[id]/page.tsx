"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Header from "@/components/Header";

type ModalType =
  | null
  | "loading"
  | "success"
  | "error"
  | "same"
  | "emailError";

export default function AtualizarPaciente() {
  const { id } = useParams();
  const router = useRouter();

  const [form, setForm] = useState<any>({
    contato: "",
    email: "",
    cep: "",
    endereco: "",
    numero: "",
    complemento: "",
    data_saida: "",
  });

  const [original, setOriginal] = useState<any>(null);
  const [modal, setModal] = useState<ModalType>(null);

  // ================= HELPERS =================
  const onlyNumbers = (v: string) => v.replace(/\D/g, "");

  const formatTelefone = (v: string) => {
    const n = onlyNumbers(v).slice(0, 11);
    if (n.length <= 2) return n;
    if (n.length <= 7) return `${n.slice(0, 2)} 9 ${n.slice(2)}`;
    return `${n.slice(0, 2)} 9 ${n.slice(2, 6)}-${n.slice(6)}`;
  };

  const formatCEP = (v: string) => {
    const n = onlyNumbers(v).slice(0, 8);
    if (n.length <= 5) return n;
    return `${n.slice(0, 5)}-${n.slice(5)}`;
  };

  const emailValido = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  // ================= BUSCAR DADOS =================
  useEffect(() => {
    fetch(`http://127.0.0.1:8000/api/paciente/${id}/`)
      .then((res) => res.json())
      .then((data) => {
        const dados = {
          contato: data.contato || "",
          email: data.email || "",
          cep: data.cep || "",
          endereco: data.endereco || "",
          numero: data.numero || "",
          complemento: data.complemento || "",
          data_saida: data.data_saida || "",
        };
        setForm(dados);
        setOriginal(dados);
      })
      .catch(() => setModal("error"));
  }, [id]);

  // ================= VIA CEP =================
  const buscarCEP = async (cep: string) => {
    if (cep.length !== 8) return;

    try {
      const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await res.json();

      if (!data.erro) {
        setForm((f: any) => ({
          ...f,
          endereco: `${data.logradouro}, ${data.bairro} - ${data.localidade}/${data.uf}`,
        }));
      }
    } catch {
      // silencioso (SEM MODAL)
    }
  };

  // ================= CHANGE =================
  const handleChange = (e: any) => {
    let { name, value } = e.target;

    if (name === "contato") value = formatTelefone(value);
    if (name === "cep") {
      value = formatCEP(value);
      buscarCEP(onlyNumbers(value));
    }

    setForm({ ...form, [name]: value });
  };

  // ================= SALVAR =================
  const handleSubmit = async () => {
    if (!emailValido(form.email)) {
      setModal("emailError");
      return;
    }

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
          `http://127.0.0.1:8000/api/paciente/${id}/`,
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
    <div className="min-h-screen bg-emerald-100">
      <Header />

      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-bold text-emerald-700 text-center mb-6">
          ✏️ Atualizar Dados do Paciente
        </h1>

        <div className="bg-white rounded-2xl shadow-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            ["contato", "Contato"],
            ["email", "Email"],
            ["cep", "CEP"],
            ["endereco", "Endereço"],
            ["numero", "Número"],
            ["complemento", "Complemento"],
          ].map(([n, l]) => (
            <div key={n}>
              <label className="font-semibold">{l}</label>
              <input
                name={n}
                value={form[n]}
                onChange={handleChange}
                className={`w-full border rounded-lg p-3 ${
                  modal === "emailError" && n === "email"
                    ? "border-red-500"
                    : ""
                }`}
              />
            </div>
          ))}

          <div className="md:col-span-2">
            <label className="font-semibold">Data de Saída</label>
            <input
              type="date"
              name="data_saida"
              value={form.data_saida}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div className="md:col-span-2 flex gap-4 mt-4">
            <button
              onClick={() => router.push("/buscarPaciente")}
              className="w-1/2 bg-gray-300 py-3 rounded-full hover:bg-gray-400 transition"
            >
              Cancelar
            </button>

            <button
              onClick={handleSubmit}
              className="w-1/2 bg-emerald-700 text-white py-3 rounded-full
                hover:bg-emerald-800 active:scale-95 transition"
            >
              Salvar
            </button>
          </div>
        </div>
      </div>

      {/* MODAL */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 text-center w-80">
            {modal === "loading" && <p>Atualizando dados...</p>}
            {modal === "success" && <p className="text-green-600 font-semibold">Dados atualizados com sucesso</p>}
            {modal === "same" && <p className="text-yellow-600 font-semibold">Os dados continuam os mesmos</p>}
            {modal === "emailError" && <p className="text-red-600 font-semibold">Informe um email com domínio válido</p>}
            {modal === "error" && <p className="text-red-600 font-semibold">Erro ao atualizar os dados</p>}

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
