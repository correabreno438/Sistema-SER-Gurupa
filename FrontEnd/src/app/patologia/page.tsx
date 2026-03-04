"use client";

import { useState } from "react";
import Header from "@/components/Header";
import { useRouter } from "next/navigation";

/* ================= ESTADO INICIAL ================= */
const initialForm: any = {
  nome: "",
  cpf: "",
  sus: "",
  mae: "",
  nascimento: "",
  genero: "",
  contato: "",
  email: "",
  cep: "",
  endereco: "",
  numero: "",
  complemento: "",
  dataEntrada: "",
  tipoAmostra: "",
  dataColeta: "",
  cidTopografia: "",
  cidMorfologia: "",
  responsavel: "",
  laudo: "",
};

/* ================= CAMPOS OBRIGATÓRIOS ================= */
const obrigatorios = [
  "nome",
  "cpf",
  "sus",
  "nascimento",
  "contato",
  "cep",
  "endereco",
  "dataEntrada",
  "tipoAmostra",
  "dataColeta",
  "cidTopografia",
  "cidMorfologia",
  "responsavel",
];

export default function CadastroPatologico() {
  const router = useRouter();

  const [form, setForm] = useState(initialForm);
  const [erros, setErros] = useState<string[]>([]);
  const [modal, setModal] =
    useState<null | "cancel" | "success" | "error" | "required">(null);
  const [loading, setLoading] = useState(false);

  /* ================= UTIL ================= */
  const onlyNumbers = (v: string) => v.replace(/\D/g, "");

  const formatCPF = (v: string) =>
    onlyNumbers(v)
      .slice(0, 11)
      .replace(/^(\d{3})(\d)/, "$1.$2")
      .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
      .replace(/\.(\d{3})(\d)/, ".$1-$2");

  const formatCEP = (v: string) =>
    onlyNumbers(v).slice(0, 8).replace(/^(\d{5})(\d)/, "$1-$2");

  const formatData = (v: string) =>
    onlyNumbers(v)
      .slice(0, 8)
      .replace(/^(\d{2})(\d)/, "$1/$2")
      .replace(/^(\d{2})\/(\d{2})(\d)/, "$1/$2/$3");

  /* ================= VIA CEP ================= */
  const buscarCEP = async (cep: string) => {
    if (cep.length !== 8) return;

    try {
      const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await res.json();

      if (!data.erro) {
        setForm((f: any) => ({
          ...f,
          endereco: `${data.logradouro} - ${data.localidade}/${data.uf}`,
        }));
      }
    } catch {}
  };

  /* ================= CHANGE ================= */
  const handleChange = (e: any) => {
    let { name, value } = e.target;

    if (name === "cpf") value = formatCPF(value);
    if (name === "sus") value = onlyNumbers(value).slice(0, 15);
    if (name === "contato") value = onlyNumbers(value).slice(0, 11);
    if (name === "cep") {
      value = formatCEP(value);
      buscarCEP(onlyNumbers(value));
    }
    if (["nascimento", "dataEntrada", "dataColeta"].includes(name)) {
      value = formatData(value);
    }

    setForm({ ...form, [name]: value });
    setErros((prev) => prev.filter((e) => e !== name));
  };

  /* ================= VALIDAR ================= */
  const validar = () => {
    const faltando = obrigatorios.filter((c) => !form[c]);
    setErros(faltando);
    if (faltando.length) {
      setModal("required");
      return false;
    }
    return true;
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async () => {
    if (!validar()) return;

    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/patologia/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error();

      setModal("success");
      setForm(initialForm);
    } catch {
      setModal("error");
    } finally {
      setLoading(false);
    }
  };

  const campoClass = (name: string) =>
    `w-full border rounded-lg p-2 ${
      erros.includes(name) ? "border-red-500" : "border-gray-300"
    }`;

  /* ================= JSX ================= */
  return (
    <div className="min-h-screen bg-emerald-100">
      <Header />

      <div className="max-w-5xl mx-auto p-6">
        <h2 className="text-3xl font-bold text-emerald-800 text-center mb-6">
          Cadastro Patológico
        </h2>

        <div className="bg-white rounded-2xl shadow-xl p-6 space-y-8">

          {/* ================= DADOS DO PACIENTE ================= */}
          <section>
            <h3 className="font-bold mb-3">Dados do Paciente</h3>
            <hr className="mb-4" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <input name="nome" value={form.nome} onChange={handleChange} className={campoClass("nome")} placeholder="Nome" />
              <input name="cpf" value={form.cpf} onChange={handleChange} className={campoClass("cpf")} placeholder="CPF" />
              <input name="sus" value={form.sus} onChange={handleChange} className={campoClass("sus")} placeholder="SUS" />

              <input name="mae" value={form.mae} onChange={handleChange} className="border rounded-lg p-2" placeholder="Mãe" />
              <input name="nascimento" value={form.nascimento} onChange={handleChange} className={campoClass("nascimento")} placeholder="Nascimento" />

              <input name="contato" value={form.contato} onChange={handleChange} className={campoClass("contato")} placeholder="Contato" />
              <input name="email" value={form.email} onChange={handleChange} className="border rounded-lg p-2" placeholder="Email" />

              <input name="cep" value={form.cep} onChange={handleChange} className={campoClass("cep")} placeholder="CEP" />
              <input name="endereco" value={form.endereco} onChange={handleChange} className={campoClass("endereco")} placeholder="Endereço" />
              <input name="numero" value={form.numero} onChange={handleChange} className="border rounded-lg p-2" placeholder="Número" />
            </div>
          </section>

          {/* ================= INTERNAÇÃO ================= */}
          <section>
            <h3 className="font-bold mb-3">Internação</h3>
            <hr className="mb-4" />
            <input
              name="dataEntrada"
              value={form.dataEntrada}
              onChange={handleChange}
              className={campoClass("dataEntrada")}
              placeholder="Data Entrada"
            />
          </section>

          {/* ================= PATOLOGIA ================= */}
          <section>
            <h3 className="font-bold mb-3">Dados Patológicos</h3>
            <hr className="mb-4" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <input name="tipoAmostra" value={form.tipoAmostra} onChange={handleChange} className={campoClass("tipoAmostra")} placeholder="Tipo Amostra" />
              <input name="dataColeta" value={form.dataColeta} onChange={handleChange} className={campoClass("dataColeta")} placeholder="Data Coleta" />
              <input name="responsavel" value={form.responsavel} onChange={handleChange} className={campoClass("responsavel")} placeholder="Responsável" />

              {/* CID TOPOGRAFIA */}
              <select name="cidTopografia" value={form.cidTopografia} onChange={handleChange} className={campoClass("cidTopografia")}>
                <option value="">CID Topografia</option>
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

              {/* CID MORFOLOGIA */}
              <select name="cidMorfologia" value={form.cidMorfologia} onChange={handleChange} className={campoClass("cidMorfologia")}>
                <option value="">CID Morfologia</option>
                <option value="8140/3">8140/3 – Adenocarcinoma</option>
                <option value="8070/3">8070/3 – Carcinoma Escamoso</option>
                <option value="8500/3">8500/3 – Carcinoma Ductal</option>
                <option value="8720/3">8720/3 – Melanoma</option>
                <option value="9590/3">9590/3 – Linfoma</option>
              </select>
            </div>

            <textarea
              name="laudo"
              value={form.laudo}
              onChange={handleChange}
              className="border rounded-lg p-3 w-full mt-4"
              placeholder="Laudo"
            />
          </section>

          {/* ================= BOTÕES ================= */}
          <div className="flex justify-center gap-6">
            <button onClick={() => setModal("cancel")} className="px-8 py-2 rounded-full bg-red-600 text-white">
              Cancelar
            </button>
            <button disabled={loading} onClick={handleSubmit} className="px-10 py-2 rounded-full bg-emerald-700 text-white">
              {loading ? "Salvando..." : "Cadastrar"}
            </button>
          </div>
        </div>
      </div>

      {/* ================= MODAL ================= */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 text-center w-80">
            <p className="font-semibold mb-4">
              {modal === "cancel" && "Deseja cancelar o cadastro?"}
              {modal === "success" && "Cadastro realizado com sucesso!"}
              {modal === "error" && "Erro ao cadastrar paciente."}
              {modal === "required" && "Preencha os campos obrigatórios."}
            </p>

            {modal === "cancel" ? (
              <div className="flex justify-center gap-4">
                <button onClick={() => router.push("/")} className="bg-red-600 text-white px-6 py-2 rounded-full">
                  Sim
                </button>
                <button onClick={() => setModal(null)} className="border px-6 py-2 rounded-full">
                  Não
                </button>
              </div>
            ) : (
              <button onClick={() => setModal(null)} className="bg-emerald-700 text-white px-6 py-2 rounded-full">
                OK
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
