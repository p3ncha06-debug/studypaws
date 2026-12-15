
import { useCallback, useEffect, useState } from "react";
import { getData, saveData } from "../utils/storage";
import "./PetCare.css";

const DEFAULT_STATS = {
  hunger: 80,
  happiness: 80,
  cleanliness: 80,
  energy: 80,
};

const CARE_ACTIONS = [
  {
    id: "feed",
    icon: "🍓",
    title: "ให้อาหาร",
    description: "เติมความอิ่มให้น้อง",
    stat: "hunger",
    amount: 20,
    message: "งั่ม ๆ น้องอิ่มแล้ว!",
  },
  {
    id: "play",
    icon: "🎾",
    title: "เล่นด้วย",
    description: "ทำให้น้องมีความสุข",
    stat: "happiness",
    amount: 20,
    message: "น้องสนุกมากเลย!",
  },
  {
    id: "bath",
    icon: "🫧",
    title: "อาบน้ำ",
    description: "ทำให้น้องสะอาดสดใส",
    stat: "cleanliness",
    amount: 20,
    message: "หอมฟุ้ง สะอาดแล้ว!",
  },
  {
    id: "rest",
    icon: "💤",
    title: "พักผ่อน",
    description: "เติมพลังให้น้อง",
    stat: "energy",
    amount: 25,
    message: "น้องสดชื่นขึ้นแล้ว!",
  },
];

const STAT_INFO = [
  { key: "hunger", label: "ความอิ่ม", icon: "🍓" },
  { key: "happiness", label: "ความสุข", icon: "💖" },
  { key: "cleanliness", label: "ความสะอาด", icon: "🫧" },
  { key: "energy", label: "พลังงาน", icon: "⚡" },
];

function clamp(value) {
  return Math.max(0, Math.min(100, value));
}

function getPetEmoji(pet) {
  const value = String(pet || "").toLowerCase();

  if (value.includes("cat") || value.includes("mimi") || value.includes("แมว")) return "🐱";
  if (value.includes("dog") || value.includes("หมา") || value.includes("สุนัข")) return "🐶";
  if (value.includes("rabbit") || value.includes("bunny") || value.includes("mochi") || value.includes("กระต่าย")) return "🐰";
  if (value.includes("bear") || value.includes("bobo") || value.includes("หมี")) return "🐻";
  if (value.includes("fox") || value.includes("kitsu") || value.includes("จิ้งจอก")) return "🦊";
  if (value.includes("panda") || value.includes("แพนด้า")) return "🐼";

  return "🐾";
}

function getStatusMessage(stats) {
  if (stats.hunger < 30) return "น้องเริ่มหิวแล้ว หาอะไรให้น้องกินกัน 🍓";
  if (stats.energy < 25) return "น้องเหนื่อยแล้ว ให้พักสักหน่อยนะ 💤";
  if (stats.cleanliness < 30) return "ถึงเวลาอาบน้ำให้น้องแล้ว 🫧";
  if (stats.happiness < 30) return "น้องอยากเล่นด้วยแล้ว 🎾";
  return "น้องสบายดี มาใช้เวลาด้วยกันนะ 💗";
}

export default function PetCare({ onBack }) {
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [pet, setPet] = useState("mochi");
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  // กลับไป Dashboard พร้อมระบบสำรอง
  const handleBack = () => {
    if (typeof onBack === "function") {
      onBack();
    } else {
      window.location.href = "/";
    }
  };

  const loadPetCare = useCallback(() => {
    setLoading(true);
    setError("");

    try {
      const currentUser = getData("currentUser", null);

      if (!currentUser) {
        throw new Error("กรุณาเข้าสู่ระบบก่อนดูแลสัตว์เลี้ยง");
      }

      setUserId(currentUser.id);
      setPet(currentUser.selectedPet || "mochi");

      const allPetCare = getData("pet_care", []);
      const savedCare = allPetCare.find(
        (item) => item.userId === currentUser.id
      );

      if (savedCare) {
        setStats({
          hunger: clamp(Number(savedCare.hunger ?? DEFAULT_STATS.hunger)),
          happiness: clamp(Number(savedCare.happiness ?? DEFAULT_STATS.happiness)),
          cleanliness: clamp(Number(savedCare.cleanliness ?? DEFAULT_STATS.cleanliness)),
          energy: clamp(Number(savedCare.energy ?? DEFAULT_STATS.energy)),
        });
      } else {
        const initialCare = {
          userId: currentUser.id,
          ...DEFAULT_STATS,
          updatedAt: new Date().toISOString(),
        };

        const success = saveData("pet_care", [
          ...allPetCare,
          initialCare,
        ]);

        if (!success) {
          throw new Error("ไม่สามารถสร้างข้อมูลสัตว์เลี้ยงได้");
        }

        setStats(DEFAULT_STATS);
      }
    } catch (err) {
      console.error("โหลด Pet Care ไม่สำเร็จ:", err);
      setError(err.message || "โหลดข้อมูลไม่สำเร็จ กรุณาลองใหม่");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPetCare();
  }, [loadPetCare]);

  function handleCare(action) {
    if (!userId || saving) return;

    const current = stats[action.stat];

    if (current >= 100) {
      setNotice(`${action.title}เต็มแล้ว ดูแลด้านอื่นกันนะ 💗`);
      return;
    }

    if (action.id === "play" && stats.energy < 10) {
      setNotice("น้องเหนื่อยแล้ว ให้พักก่อนนะ 💤");
      return;
    }

    const nextStats = {
      ...stats,
      [action.stat]: clamp(current + action.amount),
    };

    if (action.id === "play") {
      nextStats.energy = clamp(stats.energy - 10);
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const allPetCare = getData("pet_care", []);

      const updatedCare = {
        userId,
        ...nextStats,
        updatedAt: new Date().toISOString(),
      };

      const existingIndex = allPetCare.findIndex(
        (item) => item.userId === userId
      );

      const updatedPetCare = existingIndex >= 0
        ? allPetCare.map((item, index) =>
            index === existingIndex ? updatedCare : item
          )
        : [...allPetCare, updatedCare];

      const success = saveData("pet_care", updatedPetCare);

      if (!success) {
        throw new Error("บันทึกไม่สำเร็จ กรุณาลองอีกครั้ง");
      }

      setStats(nextStats);
      setNotice(action.message);
    } catch (err) {
      console.error("บันทึก Pet Care ไม่สำเร็จ:", err);
      setError(err.message || "บันทึกไม่สำเร็จ กรุณาลองอีกครั้ง");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="pet-care-page">
        <div className="pet-care-loading">
          กำลังเตรียมของให้น้อง... 🐾
        </div>
      </main>
    );
  }

  return (
    <main className="pet-care-page">
      <header className="pet-care-header">
        <div>
          <button
            type="button"
           onClick={() => {
  alert("ปุ่ม Back ทำงานแล้ว!");
  handleBack();
}}
            style={{
              padding: "10px 18px",
              marginBottom: "16px",
              border: "none",
              borderRadius: "14px",
              background: "#fff0dc",
              color: "#8b6548",
              fontSize: "15px",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            ← Back to Dashboard
          </button>

          <p className="pet-care-eyebrow">YOUR LITTLE COMPANION</p>
          <h1>Pet Care <span>🐾</span></h1>
          <p className="pet-care-subtitle">
            ดูแลน้องให้มีความสุข แล้วไปอ่านหนังสือด้วยกันนะ!
          </p>
        </div>
        <div className="pet-care-header-heart">♡</div>
      </header>

      {error && (
        <div className="pet-care-alert pet-care-alert-error" role="alert">
          {error}
          <button type="button" onClick={loadPetCare}>ลองใหม่</button>
        </div>
      )}

      <section className="pet-care-hero">
        <div className="pet-care-sparkle sparkle-one">✦</div>
        <div className="pet-care-sparkle sparkle-two">✧</div>

        <div className="pet-care-avatar" aria-label="สัตว์เลี้ยง">
          {getPetEmoji(pet)}
        </div>

        <h2>เจ้าตัวน้อยของฉัน</h2>
        <p className="pet-care-status">{getStatusMessage(stats)}</p>

        <div className="pet-care-status-pill">
          <span className="pet-care-online-dot" />
          พร้อมรับความรักจากเธอ
        </div>
      </section>

      <section className="pet-care-stats-section">
        <div className="pet-care-section-heading">
          <div>
            <h2>สถานะของน้อง</h2>
            <p>คอยดูแลทุกด้านให้อยู่ในระดับที่ดีนะ</p>
          </div>
          <span className="pet-care-stat-count">4 สถานะ</span>
        </div>

        <div className="pet-care-stats-grid">
          {STAT_INFO.map((item) => (
            <article className="pet-care-stat-card" key={item.key}>
              <div className="pet-care-stat-top">
                <span className="pet-care-stat-icon">{item.icon}</span>
                <span className="pet-care-stat-label">{item.label}</span>
                <strong>{stats[item.key]}%</strong>
              </div>

              <div
                className="pet-care-progress-track"
                role="progressbar"
                aria-label={item.label}
                aria-valuenow={stats[item.key]}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={`pet-care-progress-fill fill-${item.key}`}
                  style={{ width: `${stats[item.key]}%` }}
                />
              </div>

              <p className="pet-care-stat-caption">
                {stats[item.key] >= 70
                  ? "ดีมากเลย ✨"
                  : stats[item.key] >= 35
                    ? "ดูแลอีกนิดนะ 💗"
                    : "น้องต้องการการดูแล"}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="pet-care-actions-section">
        <div className="pet-care-section-heading">
          <div>
            <h2>วันนี้เราทำอะไรให้น้องดี?</h2>
            <p>เลือกกิจกรรมเพื่อเพิ่มค่าความเป็นอยู่ของน้อง</p>
          </div>
        </div>

        <div className="pet-care-actions-grid">
          {CARE_ACTIONS.map((action) => (
            <button
              className="pet-care-action-card"
              type="button"
              key={action.id}
              onClick={() => handleCare(action)}
              disabled={saving}
            >
              <span className={`pet-care-action-icon action-${action.id}`}>
                {action.icon}
              </span>
              <span className="pet-care-action-title">{action.title}</span>
              <span className="pet-care-action-description">
                {action.description}
              </span>
              <span className="pet-care-action-gain">
                +{action.amount} {
                  action.stat === "hunger"
                    ? "ความอิ่ม"
                    : action.stat === "happiness"
                      ? "ความสุข"
                      : action.stat === "cleanliness"
                        ? "ความสะอาด"
                        : "พลังงาน"
                }
              </span>
            </button>
          ))}
        </div>

        {saving && (
          <p className="pet-care-feedback" role="status">
            กำลังบันทึกการดูแลน้อง... 💗
          </p>
        )}

        {!saving && notice && (
          <p className="pet-care-feedback" role="status">
            {notice}
          </p>
        )}
      </section>

      <footer className="pet-care-footer">
        <span>Made with love</span> 💗 <span>StudyPaws</span>
      </footer>
    </main>
  );
}
