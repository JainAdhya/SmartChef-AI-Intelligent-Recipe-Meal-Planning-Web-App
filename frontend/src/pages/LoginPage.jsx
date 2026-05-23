import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useRecipeState } from "../context/RecipeProvider";
import axios from "axios";

const C = {
  darkGreen:    "#0A3323",
  lightGreen:   "#839958",
  beige:        "#F7F4D5",
  rosyBrown:    "#D3968C",
  midnight:     "#105666",
};

const DIET_CATEGORIES = [
  { key:"vegetarian",emoji:"🥦"},{ key:"vegan",emoji:"🌱"},
  { key:"jain",emoji:"🙏"},{ key:"non-vegetarian",emoji:"🍗"},
  { key:"eggetarian",emoji:"🥚"},{ key:"pescatarian",emoji:"🐟"},
  { key:"flexitarian",emoji:"🥗"},
];
const DIET_ALLERGIES  = ["gluten-free","dairy-free","nut-free","soy-free","egg-free","shellfish-free","peanut-free","lactose-free"];
const DIET_LIFESTYLE  = ["keto","paleo","low-carb","high-protein","low-fat","low-calorie","diabetic-friendly","heart-healthy"];
const DIET_RELIGIOUS  = ["jain","satvik","halal","kosher","no-onion-no-garlic"];

function Chip({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding: "4px 12px",
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 500,
        cursor: "pointer",
        border: `1.5px solid ${active ? C.lightGreen : "#ccc9b8"}`,
        background: active ? C.lightGreen : "transparent",
        color: active ? "#fff" : C.darkGreen,
        transition: "all 0.15s",
        letterSpacing: "0.01em",
      }}
    >
      {label}
    </button>
  );
}

function DietSection({ title, accentColor, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: accentColor, marginBottom: 8 }}>
        {title}
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{children}</div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "10px 14px",
  borderRadius: 10,
  border: `1.5px solid #ccc9b8`,
  background: "#fff",
  fontSize: 13,
  color: C.darkGreen,
  outline: "none",
  boxSizing: "border-box",
  fontFamily: "inherit",
  transition: "border-color 0.15s",
};

const labelStyle = {
  display: "block",
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  color: C.darkGreen,
  marginBottom: 5,
};

export default function Register() {
  const navigate = useNavigate();
  const fileRef  = useRef();

  const [loading, setLoading]             = useState(false);
  const [page, setPage]                   = useState("login");
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarUrl, setAvatarUrl]         = useState("");
  const [form, setForm] = useState({ name:"", email:"", password:"", confirmPassword:"" });
  const [dietary, setDietary] = useState({ categories:[], allergies:[], lifestyle:[], religious:[] });


  const { setUser } = useRecipeState();


  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const toggleDiet = (group, val) =>
    setDietary(p => ({
      ...p,
      [group]: p[group].includes(val) ? p[group].filter(v => v !== val) : [...p[group], val],
    }));

  const postDetails = (pic) => {
    if (!pic || (pic.type !== "image/jpeg" && pic.type !== "image/png")) return;
    setAvatarPreview(URL.createObjectURL(pic));
    const data = new FormData();
    data.append("file", pic);
    data.append("upload_preset", "Aria-chat");
    data.append("cloud_name", "dp2zvlh5o");
    fetch("https://api.cloudinary.com/v1_1/dp2zvlh5o/image/upload", { method:"POST", body:data })
      .then(r => r.json()).then(d => setAvatarUrl(d.url || "")).catch(console.error);
  };

  const handleStep1 = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password || !form.confirmPassword) return alert("Fill all fields");
    if (form.password.length < 6) return alert("Password must be at least 6 characters");
    if (form.password !== form.confirmPassword) return alert("Passwords do not match");
    setPage("signup2");
  };

  const handleSubmit = async (skipDiet=false) => {
    try {
      setLoading(true);
      const { data } = await axios.post("/api/auth/register", {
        name: form.name, email: form.email, password: form.password,
        avatar: avatarUrl, dietary: skipDiet ? {} : dietary,
      }, { headers: { "Content-Type":"application/json" } });
      const normalizedUser = {
      ...data.user,
      token: data.token
    };

    // Store this flattened structure instead
    localStorage.setItem("userInfo", JSON.stringify(normalizedUser));
    setUser(normalizedUser);
    
    navigate("/recipes");
  } catch (err) {
    alert(err?.response?.data?.error || "Registration Failed");
  } finally { setLoading(false); }
  };

  // Inside Register.jsx -> update handleLogin:
const handleLogin = async (e) => {
  e.preventDefault();
  try {
    setLoading(true);
    const { data } = await axios.post("/api/auth/login",
      { email: form.email, password: form.password },
      { headers: { "Content-Type": "application/json" } }
    );

    const normalizedUser = {
      ...data.user,
      token: data.token
    };

    localStorage.setItem("userInfo", JSON.stringify(normalizedUser));
    setUser(normalizedUser);
    
    navigate("/recipes");
  } catch (err) {
    // Check for data.error first to mirror your express controllers!
    const backendFeedback = err?.response?.data?.error || err?.response?.data?.message || "Login Failed";
    alert(backendFeedback);
  } finally { 
    setLoading(false); 
  }
};

  return (
    <div style={{
      minHeight: "100vh",
      width:"100vw",
      background: C.beige,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px 16px",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
    }}>
      <div style={{
        width: "100%",
        maxWidth: 860,
        display: "grid",
        gridTemplateColumns: "340px 1fr",
        borderRadius: 24,
        overflow: "hidden",
        boxShadow: "0 20px 60px rgba(10,51,35,0.15), 0 4px 16px rgba(10,51,35,0.08)",
        background: C.beige,
      }}>

        {/* ── LEFT PANEL ── */}
        <div style={{
          background: C.darkGreen,
          padding: "40px 32px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          minHeight: 520,
          position: "relative",
          overflow: "hidden",
        }}>
          {/* decorative circle blobs */}
          <div style={{ position:"absolute", top:-60, left:-60, width:200, height:200, borderRadius:"50%", background: C.midnight, opacity:0.4 }} />
          <div style={{ position:"absolute", bottom:-40, right:-40, width:160, height:160, borderRadius:"50%", background: C.lightGreen, opacity:0.15 }} />
          <div style={{ position:"absolute", top:"55%", right:16, width:80, height:80, borderRadius:"50%", background: C.rosyBrown, opacity:0.12 }} />

          {/* logo */}
          <div style={{ position:"relative", zIndex:1, display:"flex", alignItems:"center", gap:10 }}>
            <div style={{
              width:36, height:36, borderRadius:10,
              background: C.rosyBrown,
              display:"flex", alignItems:"center", justifyContent:"center",
              fontWeight:800, fontSize:16, color: C.beige,
            }}>S</div>
            <span style={{ color: C.beige, fontWeight:700, fontSize:16, letterSpacing:"0.02em" }}>SmartChef</span>
          </div>

          {/* centre */}
          <div style={{ position:"relative", zIndex:1, textAlign:"center" }}>
            <div style={{
              width:80, height:80, borderRadius:"50%", margin:"0 auto 20px",
              background:"rgba(247,244,213,0.08)",
              border:"1px solid rgba(247,244,213,0.14)",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:36,
            }}>🍽️</div>
            <p style={{ color: C.lightGreen, fontSize:10, fontWeight:700, letterSpacing:"0.14em", textTransform:"uppercase", marginBottom:10 }}>
              You can easily
            </p>
            <h2 style={{ color: C.beige, fontSize:22, fontWeight:800, lineHeight:1.35, margin:0 }}>
              {page==="login"   && "Welcome back, chef. Your kitchen awaits."}
              {page==="signup1" && "Set up your personal recipe hub in minutes."}
              {page==="signup2" && "Tell us how you eat — we'll handle the rest."}
            </h2>
          </div>

          {/* footer */}
          <p style={{ position:"relative", zIndex:1, color: C.lightGreen, fontSize:11, letterSpacing:"0.05em" }}>
            AI‑powered • Personalised • Delicious
          </p>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div style={{
          background: C.beige,
          padding: page==="signup2" ? "32px 36px" : "48px 40px",
          display:"flex", flexDirection:"column", justifyContent:"center",
          overflowY: page==="signup2" ? "auto" : "visible",
          maxHeight: page==="signup2" ? 620 : "none",
        }}>

          {/* ═══ LOGIN ═══ */}
          {page==="login" && (
            <form onSubmit={handleLogin}>
              <p style={{ fontSize:11, fontWeight:700, letterSpacing:"0.14em", textTransform:"uppercase", color: C.lightGreen, marginBottom:6 }}>
                Welcome back
              </p>
              <h1 style={{ fontSize:30, fontWeight:800, color: C.darkGreen, margin:"0 0 6px", lineHeight:1.2 }}>Sign in</h1>
              <p style={{ fontSize:13, color: C.midnight, marginBottom:28, lineHeight:1.6 }}>
                Access your tasks, notes and projects anytime —<br/>keep everything flowing in one place.
              </p>

              <div style={{ marginBottom:16 }}>
                <label style={labelStyle}>Your email</label>
                <input style={inputStyle} type="email" placeholder="chef@example.com"
                  value={form.email} onChange={set("email")} required
                  onFocus={e => e.target.style.borderColor=C.lightGreen}
                  onBlur={e => e.target.style.borderColor="#ccc9b8"}
                />
              </div>
              <div style={{ marginBottom:24 }}>
                <label style={labelStyle}>Password</label>
                <input style={inputStyle} type="password" placeholder="••••••••"
                  value={form.password} onChange={set("password")} required
                  onFocus={e => e.target.style.borderColor=C.lightGreen}
                  onBlur={e => e.target.style.borderColor="#ccc9b8"}
                />
              </div>

              <button type="submit" disabled={loading} style={{
                width:"100%", padding:"13px", borderRadius:12,
                background: C.midnight, color: C.beige,
                border:"none", fontSize:14, fontWeight:700,
                cursor:loading?"not-allowed":"pointer", letterSpacing:"0.03em",
                opacity: loading ? 0.7 : 1,
                transition:"opacity 0.15s",
              }}>
                {loading ? "Signing in…" : "Get Started →"}
              </button>

              <p style={{ textAlign:"center", fontSize:13, color: C.midnight }}>
                Don't have an account?{" "}
                <button type="button" onClick={() => setPage("signup1")} style={{
                  background:"none", border:"none", cursor:"pointer",
                  color: C.rosyBrown, fontWeight:700, fontSize:13, textDecoration:"underline",
                }}>Sign up</button>
              </p>

              <div style={{
                marginTop:16, padding:"10px 14px", borderRadius:10,
                background:"rgba(16,86,102,0.07)", fontSize:12, color: C.midnight,
              }}>
                💡 Demo: <strong>admin@smartchef.ai</strong> / <strong>admin123456</strong>
              </div>
            </form>
          )}

          {/* ═══ SIGNUP STEP 1 ═══ */}
          {page==="signup1" && (
            <form onSubmit={handleStep1}>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                <span style={{
                  fontSize:11, fontWeight:800, padding:"3px 10px", borderRadius:999,
                  background: C.lightGreen, color:"#fff",
                }}>1 / 2</span>
                <span style={{ fontSize:10, fontWeight:700, letterSpacing:"0.14em", textTransform:"uppercase", color: C.lightGreen }}>
                  Account details
                </span>
              </div>
              <h1 style={{ fontSize:30, fontWeight:800, color: C.darkGreen, margin:"0 0 4px", lineHeight:1.2 }}>Create account</h1>
              <p style={{ fontSize:13, color: C.midnight, marginBottom:24, lineHeight:1.5 }}>Start building your personal recipe hub.</p>

              {/* avatar */}
              <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:22 }}>
                <div
                  onClick={() => fileRef.current?.click()}
                  style={{
                    width:56, height:56, borderRadius:"50%", flexShrink:0,
                    border:`2px dashed ${C.rosyBrown}`,
                    background:"rgba(211,150,140,0.08)",
                    display:"flex", alignItems:"center", justifyContent:"center",
                    cursor:"pointer", overflow:"hidden", transition:"transform 0.15s",
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform="scale(1.05)"}
                  onMouseLeave={e => e.currentTarget.style.transform="scale(1)"}
                >
                  {avatarPreview
                    ? <img src={avatarPreview} style={{ width:"100%", height:"100%", objectFit:"cover" }} alt="avatar" />
                    : <span style={{ fontSize:22 }}>👤</span>
                  }
                </div>
                <input ref={fileRef} type="file" accept="image/*" style={{ display:"none" }}
                  onChange={e => postDetails(e.target.files[0])} />
                <div>
                  <p style={{ fontSize:13, fontWeight:600, color: C.darkGreen, margin:"0 0 2px" }}>Profile photo</p>
                  <p style={{ fontSize:11, color: C.lightGreen, margin:0 }}>PNG / JPG up to 5 MB</p>
                </div>
              </div>

              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:12 }}>
                <div>
                  <label style={labelStyle}>Full name</label>
                  <input style={inputStyle} placeholder="Ramsay Gordon"
                    value={form.name} onChange={set("name")} required
                    onFocus={e => e.target.style.borderColor=C.lightGreen}
                    onBlur={e => e.target.style.borderColor="#ccc9b8"} />
                </div>
                <div>
                  <label style={labelStyle}>Email</label>
                  <input style={inputStyle} type="email" placeholder="chef@example.com"
                    value={form.email} onChange={set("email")} required
                    onFocus={e => e.target.style.borderColor=C.lightGreen}
                    onBlur={e => e.target.style.borderColor="#ccc9b8"} />
                </div>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:24 }}>
                <div>
                  <label style={labelStyle}>Password</label>
                  <input style={inputStyle} type="password" placeholder="Min 6 chars"
                    value={form.password} onChange={set("password")} required
                    onFocus={e => e.target.style.borderColor=C.lightGreen}
                    onBlur={e => e.target.style.borderColor="#ccc9b8"} />
                </div>
                <div>
                  <label style={labelStyle}>Confirm</label>
                  <input style={inputStyle} type="password" placeholder="Repeat password"
                    value={form.confirmPassword} onChange={set("confirmPassword")} required
                    onFocus={e => e.target.style.borderColor=C.lightGreen}
                    onBlur={e => e.target.style.borderColor="#ccc9b8"} />
                </div>
              </div>

              <button type="submit" style={{
                width:"100%", padding:"13px", borderRadius:12,
                background: C.darkGreen, color: C.beige,
                border:"none", fontSize:14, fontWeight:700,
                cursor:"pointer", letterSpacing:"0.03em",
                transition:"opacity 0.15s",
              }}
                onMouseEnter={e => e.target.style.opacity="0.88"}
                onMouseLeave={e => e.target.style.opacity="1"}
              >
                Continue to preferences →
              </button>

              <p style={{ textAlign:"center", fontSize:13, color: C.midnight, marginTop:16 }}>
                Already have an account?{" "}
                <button type="button" onClick={() => setPage("login")} style={{
                  background:"none", border:"none", cursor:"pointer",
                  color: C.rosyBrown, fontWeight:700, fontSize:13, textDecoration:"underline",
                }}>Sign in</button>
              </p>
            </form>
          )}

          {/* ═══ SIGNUP STEP 2 — dietary ═══ */}
          {page==="signup2" && (
            <div>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                <span style={{
                  fontSize:11, fontWeight:800, padding:"3px 10px", borderRadius:999,
                  background: C.rosyBrown, color:"#fff",
                }}>2 / 2</span>
                <span style={{ fontSize:10, fontWeight:700, letterSpacing:"0.14em", textTransform:"uppercase", color: C.rosyBrown }}>
                  Optional
                </span>
              </div>
              <h1 style={{ fontSize:26, fontWeight:800, color: C.darkGreen, margin:"0 0 4px" }}>Dietary preferences</h1>
              <p style={{ fontSize:13, color: C.midnight, marginBottom:20, lineHeight:1.5 }}>
                Help us personalise your recipes. You can update this anytime.
              </p>

              <DietSection title="Diet type" accentColor={C.midnight}>
                {DIET_CATEGORIES.map(({ key, emoji }) => (
                  <Chip key={key} label={`${emoji} ${key}`}
                    active={dietary.categories.includes(key)}
                    onClick={() => toggleDiet("categories", key)} />
                ))}
              </DietSection>

              <DietSection title="Allergies" accentColor={C.rosyBrown}>
                {DIET_ALLERGIES.map(a => (
                  <Chip key={a} label={a}
                    active={dietary.allergies.includes(a)}
                    onClick={() => toggleDiet("allergies", a)} />
                ))}
              </DietSection>

              <DietSection title="Lifestyle" accentColor={C.lightGreen}>
                {DIET_LIFESTYLE.map(l => (
                  <Chip key={l} label={l}
                    active={dietary.lifestyle.includes(l)}
                    onClick={() => toggleDiet("lifestyle", l)} />
                ))}
              </DietSection>

              <DietSection title="Religious / Cultural" accentColor={C.darkGreen}>
                {DIET_RELIGIOUS.map(r => (
                  <Chip key={r} label={r}
                    active={dietary.religious.includes(r)}
                    onClick={() => toggleDiet("religious", r)} />
                ))}
              </DietSection>

              <div style={{ display:"flex", gap:10, marginTop:4 }}>
                <button type="button" onClick={() => handleSubmit(true)} disabled={loading} style={{
                  flex:1, padding:"12px", borderRadius:12,
                  border:`1.5px solid ${C.lightGreen}`, background:"transparent",
                  color: C.lightGreen, fontSize:13, fontWeight:700, cursor:"pointer",
                  transition:"opacity 0.15s", opacity: loading?0.6:1,
                }}>
                  Skip for now
                </button>
                <button type="button" onClick={() => handleSubmit(false)} disabled={loading} style={{
                  flex:1.6, padding:"12px", borderRadius:12,
                  background: C.rosyBrown, border:"none",
                  color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer",
                  transition:"opacity 0.15s", opacity: loading?0.6:1,
                }}>
                  {loading ? "Creating…" : "Create Account 🎉"}
                </button>
              </div>

              <button type="button" onClick={() => setPage("signup1")} style={{
                display:"block", width:"100%", marginTop:14,
                background:"none", border:"none", cursor:"pointer",
                fontSize:12, color: C.midnight, textDecoration:"underline",
              }}>
                ← Back to account details
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}





