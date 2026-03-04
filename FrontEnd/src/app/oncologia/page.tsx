"use client";

import { useState } from "react";
import Header from "@/components/Header";
import { useRouter } from "next/navigation";

export default function CadastroOncologico() {
  const router = useRouter();

  const [form, setForm] = useState({
    nome: "",
    cpf: "",
    sus: "",
    nascimento: "",
    contato: "",
    email: "",
    cep: "",
    endereco: "",
    numero: "",
    dataEntrada: "",
    cidO: "",
    tipoCancer: "",
    localTumor: "",
    tipoHistologico: "",
    tratamento: "",
    statusTratamento: "",
    estagio: "",
  });

  const [pacienteEncontrado, setPacienteEncontrado] = useState<any>(null);

  const [modal, setModal] = useState<
    null |
    "patoExiste" |
    "patoNaoExiste" |
    "irParaPato" |
    "obrigatorio" |
    "success" |
    "error"
  >(null);

  const [loading, setLoading] = useState(false);

  const onlyNumbers = (v: string) => v.replace(/\D/g, "");

  const formatCPF = (v: string) => {
    const n = onlyNumbers(v).slice(0, 11);
    return n
      .replace(/^(\d{3})(\d)/, "$1.$2")
      .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
      .replace(/\.(\d{3})(\d)/, ".$1-$2");
  };

  const formatCEP = (v: string) =>
    onlyNumbers(v).slice(0, 8).replace(/^(\d{5})(\d)/, "$1-$2");

  const formatData = (v: string) =>
    onlyNumbers(v)
      .slice(0, 8)
      .replace(/^(\d{2})(\d)/, "$1/$2")
      .replace(/^(\d{2})\/(\d{2})(\d)/, "$1/$2/$3");

  // 🔍 BUSCAR CPF (SEM PREENCHER AINDA)
  const buscarPaciente = async (cpfFormatado: string) => {
    const cpf = onlyNumbers(cpfFormatado);
    if (cpf.length !== 11) return;

    try {
      const res = await fetch(
        `http://127.0.0.1:8000/api/buscar-paciente/?busca=${cpf}`
      );

      if (!res.ok) {
        setModal("patoNaoExiste");
        return;
      }

      const data = await res.json();
      setPacienteEncontrado(data.paciente);
      setModal("patoExiste");
    } catch {
      setModal("patoNaoExiste");
    }
  };

  const aplicarDadosPatologia = () => {
    setForm((f) => ({
      ...f,
      ...pacienteEncontrado,
    }));
    setModal(null);
  };

  const handleChange = (e: any) => {
    let { name, value } = e.target;

    if (name === "cpf") {
      value = formatCPF(value);
      setForm({ ...form, cpf: value });
      buscarPaciente(value);
      return;
    }

    if (name === "cep") value = formatCEP(value);
    if (name === "dataEntrada") value = formatData(value);

    setForm({ ...form, [name]: value });
  };

  // ✅ VALIDAÇÃO FINAL
  const validar = () => {
    const obrigatorios = [
      "dataEntrada",
      "cidO",
      "tipoCancer",
      "localTumor",
      "tipoHistologico",
      "tratamento",
      "statusTratamento",
      "estagio",
    ];

    return obrigatorios.every((c) => form[c as keyof typeof form]);
  };

  const handleSubmit = async () => {
    if (!validar()) {
      setModal("obrigatorio");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/oncologia/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error();
      setModal("success");
    } catch {
      setModal("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 to-rose-200">
      <Header />

      <div className="max-w-6xl mx-auto p-6">
        <h2 className="text-3xl font-bold text-pink-800 text-center mb-6">
          Cadastro Oncológico
        </h2>

        <div className="bg-white rounded-2xl shadow-xl p-6">

          {/* DADOS DO PACIENTE */}
          <h3 className="font-bold mb-3">Dados do Paciente</h3>
          <hr className="mb-4" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            {[
              ["nome","Nome"],["cpf","CPF"],["sus","SUS"],
              ["nascimento","Nascimento"],["contato","Contato"],
              ["email","Email"],["cep","CEP"],
              ["endereco","Endereço"],["numero","Número"],
            ].map(([n,l]) => (
              <div key={n}>
                <label className="font-semibold">{l}</label>
                <input
                  name={n}
                  value={(form as any)[n]}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-2"
                />
              </div>
            ))}
          </div>

          {/* INTERNAÇÃO */}
          <h3 className="font-bold mt-6 mb-3">Dados de Internação</h3>
          <hr className="mb-4" />

          <input
            name="dataEntrada"
            value={form.dataEntrada}
            onChange={handleChange}
            placeholder="Data de Entrada"
            className="border rounded-lg p-2 w-48"
          />

          {/* ONCOLOGIA */}
          <h3 className="font-bold mt-6 mb-3">Dados Oncológicos</h3>
          <hr className="mb-4" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            {[
              ["cidO","CID-O"],
              ["tipoCancer","Tipo de Câncer"],
              ["localTumor","Local do Tumor"],
              ["tipoHistologico","Tipo Histológico"],
              ["tratamento","Tratamento"],
            ].map(([n,l]) => (
              <input
                key={n}
                name={n}
                placeholder={l}
                value={(form as any)[n]}
                onChange={handleChange}
                className="border rounded-lg p-2"
              />
            ))}

            <select name="statusTratamento" value={form.statusTratamento} onChange={handleChange} className="border rounded-lg p-2">
              <option value="">Status do Tratamento</option>
              <option value="em_andamento">Em andamento</option>
              <option value="concluido">Concluído</option>
              <option value="nao_iniciado">Não iniciado</option>
            </select>

            <select name="estagio" value={form.estagio} onChange={handleChange} className="border rounded-lg p-2">
              <option value="">Estágio</option>
              <option value="I">I</option>
              <option value="II">II</option>
              <option value="III">III</option>
              <option value="IV">IV</option>
            </select>
          </div>

          {/* BOTÕES */}
          <div className="flex justify-center gap-6 mt-8">
            <button onClick={() => router.push("/")} className="px-8 py-2 rounded-full bg-red-600 text-white">
              Cancelar
            </button>

            <button onClick={handleSubmit} disabled={loading} className="px-10 py-2 rounded-full bg-pink-700 text-white">
              {loading ? "Salvando..." : "Cadastrar"}
            </button>
          </div>
        </div>
      </div>

      {/* MODAIS */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 text-center w-96">
            <p className="font-semibold mb-4">
              {modal === "patoExiste" && "Este CPF possui cadastro em Patologia. Deseja utilizar os dados?"}
              {modal === "patoNaoExiste" && "Este CPF não possui cadastro em Patologia. Deseja continuar manualmente?"}
              {modal === "irParaPato" && "Deseja cadastrar este paciente primeiro na Patologia?"}
              {modal === "obrigatorio" && "Preencha os dados de internação e oncologia."}
              {modal === "success" && "Cadastro oncológico realizado com sucesso!"}
              {modal === "error" && "Erro ao cadastrar paciente."}
            </p>

            <div className="flex justify-center gap-4">
              {modal === "patoExiste" && (
                <>
                  <button onClick={aplicarDadosPatologia} className="bg-pink-700 text-white px-6 py-2 rounded-full">Sim</button>
                  <button onClick={() => setModal(null)} className="border px-6 py-2 rounded-full">Não</button>
                </>
              )}

              {modal === "patoNaoExiste" && (
                <>
                  <button onClick={() => setModal(null)} className="bg-pink-700 text-white px-6 py-2 rounded-full">Sim</button>
                  <button onClick={() => setModal("irParaPato")} className="border px-6 py-2 rounded-full">Não</button>
                </>
              )}

              {modal === "irParaPato" && (
                <>
                  <button onClick={() => router.push("/patologia")} className="bg-pink-700 text-white px-6 py-2 rounded-full">Sim</button>
                  <button onClick={() => router.push("/")} className="border px-6 py-2 rounded-full">Não</button>
                </>
              )}

              {["obrigatorio","success","error"].includes(modal) && (
                <button onClick={() => setModal(null)} className="bg-pink-700 text-white px-6 py-2 rounded-full">
                  OK
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
