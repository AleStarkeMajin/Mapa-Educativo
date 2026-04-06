import React, { useState } from "react";
import type { User, UserRole, MindMapNode } from "../types";

interface AuthModalProps {
  onRegister: (user: User, initialNodes?: MindMapNode[]) => void;
  onLogin: (user: User, savedNodes: MindMapNode[], baseVersion: number) => void;
}

const STORAGE_USERS_DB = "nexus_users_database_v2";

const AuthModal: React.FC<AuthModalProps> = ({ onRegister, onLogin }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [input, setInput] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const OWNER_EMAIL = "alejandro.starke@gmail.com";

  const getUsersDB = (): any[] => {
    const db = localStorage.getItem(STORAGE_USERS_DB);
    return db ? JSON.parse(db) : [];
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!input || (!isLoginMode && !name)) {
      setError("Por favor, completa todos los campos.");
      return;
    }

    const db = getUsersDB();
    const normalizedInput = input.toLowerCase().trim();

    if (isLoginMode) {
      // LOGIN LOGIC
      const existingUser = db.find(
        (u) => u.emailOrPhone.toLowerCase() === normalizedInput,
      );
      if (!existingUser) {
        setError("Esta cuenta no existe. Por favor, regístrate primero.");
        return;
      }

      onLogin(
        {
          id: existingUser.id,
          name: existingUser.name,
          emailOrPhone: existingUser.emailOrPhone,
          role: existingUser.role,
        },
        existingUser.nodes,
        existingUser.baseVersion || 1,
      );
    } else {
      // REGISTER LOGIC
      const alreadyExists = db.find(
        (u) => u.emailOrPhone.toLowerCase() === normalizedInput,
      );
      if (alreadyExists) {
        setError("Ya existe una cuenta con este correo/teléfono.");
        return;
      }

      const role: UserRole =
        normalizedInput === OWNER_EMAIL ? "owner" : "student";
      const newUserProfile: User = {
        id: `user-${Date.now()}`,
        emailOrPhone: normalizedInput,
        name: name.trim(),
        role: role,
      };

      onRegister(newUserProfile);
    }
  };

  return (
    <div className="fixed inset-0 z-[2000] bg-slate-900 flex items-center justify-center p-4 overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-500 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 -right-24 w-80 h-80 bg-amber-500 rounded-full blur-3xl"></div>
      </div>

      <div className="bg-white rounded-[40px] shadow-2xl max-w-md w-full p-10 relative z-10 animate-in zoom-in duration-500">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl mx-auto flex items-center justify-center text-white text-2xl shadow-xl shadow-indigo-200 mb-6">
            <i className="fas fa-brain"></i>
          </div>
          <h2 className="text-2xl font-black text-slate-800 mb-1">
            KnowledgeNexus
          </h2>
          <p className="text-slate-400 text-sm font-medium">
            {isLoginMode ? "Bienvenido de nuevo" : "Crea tu cuenta de estudio"}
          </p>
        </div>

        {/* Tabs Toggle */}
        <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-8">
          <button
            onClick={() => {
              setIsLoginMode(true);
              setError("");
            }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${isLoginMode ? "bg-white text-indigo-600 shadow-sm" : "text-slate-400"}`}
          >
            Entrar
          </button>
          <button
            onClick={() => {
              setIsLoginMode(false);
              setError("");
            }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${!isLoginMode ? "bg-white text-indigo-600 shadow-sm" : "text-slate-400"}`}
          >
            Registrarse
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLoginMode && (
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">
                Tu Nombre
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Alejandro Starke"
                className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl outline-none transition-all font-medium text-slate-700 text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">
              Correo o Teléfono
            </label>
            <input
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setError("");
              }}
              placeholder="email@ejemplo.com"
              className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl outline-none transition-all font-medium text-slate-700 text-sm"
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl text-[11px] font-bold flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
              <i className="fas fa-exclamation-circle"></i>
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 transform active:scale-95"
          >
            {isLoginMode ? "Iniciar Sesión" : "Crear Cuenta"}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">
            Tus cambios se guardan automáticamente
            <br />
            en tu perfil personal.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
