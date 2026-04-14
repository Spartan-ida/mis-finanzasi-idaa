import { useState, useEffect } from "react";
import { createClient } from '@supabase/supabase-js';

// Configuración de Supabase
const supabaseUrl = 'https://sbyubafzrlwgdrhdcjez.supabase.co';
const supabaseKey = 'TU_ANON_KEY_AQUÍ'; // Pega aquí tu clave pública directamente
const supabase = createClient(supabaseUrl, supabaseKey);

const COLORS = {
  bg: "#fffff4",
  success: "#98f6a9",
  danger: "#fa5f49",
  text: "#4a4a4a",
  cardBg: "rgba(255, 255, 255, 0.6)", // Tarjetas transparentes
  border: "rgba(0, 0, 0, 0.05)"
};

export default function FinanzasApp() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [data, setData] = useState({ ingresos: [], gastos: [], deudas: [], presupuestos: [] });

  // 1. Manejo de Sesión
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchUserData(session.user.id);
      setLoading(false);
    });
  }, []);

  // 2. Obtener datos de la nube
  const fetchUserData = async (userId) => {
    const { data: record, error } = await supabase
      .from('finanzas')
      .select('datos')
      .eq('user_id', userId)
      .single();
    
    if (record) setData(record.datos);
  };

  // 3. Guardar datos en la nube (Sincronización)
  const syncData = async (newData) => {
    setData(newData);
    if (user) {
      await supabase.from('finanzas').upsert({ 
        user_id: user.id, 
        datos: newData,
        updated_at: new Date()
      });
    }
  };

  // 4. Funciones de Auth
  const handleLogin = async (e) => {
    e.preventDefault();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) alert(error.message);
    else setUser(data.user);
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) alert(error.message);
    else alert("¡Revisa tu correo de confirmación!");
  };

  if (loading) return <div style={{ backgroundColor: COLORS.bg, height: "100vh" }}></div>;

  // --- VISTA DE LOGIN ---
  if (!user) {
    return (
      <div style={{ backgroundColor: COLORS.bg, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
        <div className="glass-card" style={{ maxWidth: "400px", width: "100%", textAlign: "center" }}>
          <h2 style={{ fontFamily: 'DM Sans', marginBottom: "20px" }}>Bienvenido 🌿</h2>
          <form onSubmit={handleLogin}>
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button className="btn-main" type="submit" style={{ background: COLORS.success, color: "#2d6a4f", marginBottom: "10px" }}>Entrar</button>
            <button className="btn-main" type="button" onClick={handleSignUp} style={{ background: "transparent", border: `1px solid ${COLORS.success}`, color: "#2d6a4f" }}>Registrarme</button>
          </form>
        </div>
      </div>
    );
  }

  // --- VISTA PRINCIPAL (Resumen) ---
  return (
    <div style={{ backgroundColor: COLORS.bg, minHeight: "100vh", padding: "20px" }}>
       <style>{`
        .glass-card {
          background: ${COLORS.cardBg};
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border: 1px solid ${COLORS.border};
          border-radius: 24px;
          padding: 25px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.02);
          margin-bottom: 20px;
        }
        input {
          width: 100%; padding: 15px; border-radius: 12px; border: 1px solid rgba(0,0,0,0.05);
          background: white; margin-bottom: 12px; font-size: 16px;
        }
        .btn-main {
          width: 100%; padding: 15px; border-radius: 15px; border: none; font-weight: 700; cursor: pointer;
        }
      `}</style>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
        <h1 style={{ fontSize: "22px" }}>Hola ✨</h1>
        <button onClick={() => supabase.auth.signOut()} style={{ background: "none", border: "none", color: COLORS.danger }}>Cerrar sesión</button>
      </div>

      <div className="glass-card" style={{ background: `linear-gradient(135deg, #ffffff, ${COLORS.success}55)` }}>
        <p style={{ fontSize: "14px", opacity: 0.6 }}>Balance Disponible</p>
        <h2 style={{ fontSize: "36px", color: COLORS.text }}>
          ${(data.ingresos.reduce((s,i) => s + Number(i.monto), 0) - data.gastos.reduce((s,g) => s + Number(g.monto), 0)).toLocaleString()}
        </h2>
      </div>

      {/* Aquí seguirían tus pestañas de Ingresos y Gastos usando syncData(newData) */}
    </div>
  );
}