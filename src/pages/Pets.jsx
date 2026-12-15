
import { useState, useEffect } from "react";
import { getData, saveData } from "../utils/storage";
import "./Pets.css";

function Pets({ onBack, onPlanner, onHistory, onPetCare }) {
  const [xp, setXp] = useState(
    () => Number(getData("currentUser", null)?.xp) || 0
  );

  const [selectedPet, setSelectedPet] = useState("mochi");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const pets = [
    { id: "mochi", name: "Mochi", animal: "🐰", unlockLevel: 1 },
    { id: "mimi", name: "Mimi", animal: "🐱", unlockLevel: 2 },
    { id: "bobo", name: "Bobo", animal: "🐻", unlockLevel: 3 },
    { id: "kitsu", name: "Kitsu", animal: "🦊", unlockLevel: 5 },
  ];

  const level = Math.floor(xp / 100) + 1;

  useEffect(() => {
    const loadProfile = () => {
      setLoading(true);
      setMessage("");

      const currentUser = getData("currentUser", null);

      if (!currentUser) {
        setMessage("กรุณาเข้าสู่ระบบก่อนนะ 💗");
        setLoading(false);
        return;
      }

      const validPets = pets.map((pet) => pet.id);

      const savedPet = validPets.includes(currentUser.selectedPet)
        ? currentUser.selectedPet
        : "mochi";

      setSelectedPet(savedPet);
      setXp(Number(currentUser.xp) || 0);

      setLoading(false);
    };

    loadProfile();
  }, []);

  function choosePet(pet) {
    if (level < pet.unlockLevel || saving) return;

    setSaving(true);
    setMessage("");

    const currentUser = getData("currentUser", null);

    if (!currentUser) {
      setMessage("กรุณาเข้าสู่ระบบก่อนนะ 💗");
      setSaving(false);
      return;
    }

    const updatedUser = {
      ...currentUser,
      selectedPet: pet.id,
    };

    const userSaved = saveData("currentUser", updatedUser);

    if (!userSaved) {
      setMessage("เปลี่ยนน้องไม่สำเร็จ ลองอีกครั้งนะ");
      setSaving(false);
      return;
    }

    // อัปเดตข้อมูลผู้ใช้ในรายการ users ด้วย
    const users = getData("users", []);
    const updatedUsers = users.map((user) =>
      user.id === currentUser.id
        ? { ...user, selectedPet: pet.id }
        : user
    );

    saveData("users", updatedUsers);

    setSelectedPet(pet.id);
    setMessage(`เลือก ${pet.name} แล้ว! 💕`);
    setSaving(false);
  }

  return (
    <main className="pets-page">
      <nav className="pets-nav">
        <button type="button" onClick={onBack}>
          🏠 Dashboard
        </button>

        <div className="pets-nav-links">
          <button type="button" onClick={onPlanner}>
            📅 Planner
          </button>

          <button type="button" onClick={onHistory}>
            📊 History
          </button>

          <button type="button" className="active">
            🐾 Pets
          </button>

          <button
            type="button"
            onClick={onPetCare}
            disabled={!onPetCare}
          >
            💗 Pet Care
          </button>
        </div>
      </nav>

      <header className="pets-header">
        <p className="pets-eyebrow">YOUR LITTLE FRIENDS</p>
        <h1>My Pet Collection 🐾</h1>
        <p>สะสม XP เพื่อปลดล็อกเพื่อนตัวน้อยของเธอ</p>

        <div className="pets-level">
          <span>⭐ Level {level}</span>
          <span>{xp} XP</span>
        </div>
      </header>

      {message && (
        <p className="pets-message" role="status">
          {message}
        </p>
      )}

      {loading ? (
        <p className="pets-loading">กำลังโหลดข้อมูลน้อง... 🐾</p>
      ) : (
        <>
          <section className="pet-card">
            {pets
              .filter((pet) => pet.id === selectedPet)
              .map((pet) => (
                <div className="selected-pet" key={pet.id}>
                  <div className="selected-pet-emoji">
                    {pet.animal}
                  </div>

                  <p className="selected-pet-label">
                    YOUR CURRENT COMPANION
                  </p>

                  <h2>{pet.name}</h2>
                  <p>เพื่อนตัวน้อยที่คอยเป็นกำลังใจให้เธอ 💕</p>

                  <button
                    type="button"
                    onClick={onPetCare}
                    disabled={!onPetCare}
                  >
                    🫧 ไปดูแลน้องกัน!
                  </button>
                </div>
              ))}
          </section>

          <section className="pet-care-entry">
            <div className="pet-care-entry-icon">🫧</div>

            <div className="pet-care-entry-text">
              <h2>Time to care for your pet!</h2>
              <p>
                ให้อาหาร เล่นด้วย และดูแลเจ้าตัวน้อยของเธอ 💕
              </p>
            </div>

            <button
              type="button"
              onClick={onPetCare}
              disabled={!onPetCare}
            >
              ดูแลน้องเลย →
            </button>
          </section>

          <section className="pet-collection">
            <div className="pet-collection-heading">
              <div>
                <p className="pets-eyebrow">MEET YOUR FRIENDS</p>
                <h2>Pet Collection</h2>
              </div>

              <span>
                {pets.filter((pet) => level >= pet.unlockLevel).length} / {pets.length} unlocked
              </span>
            </div>

            <div className="pet-grid">
              {pets.map((pet) => {
                const unlocked = level >= pet.unlockLevel;
                const selected = selectedPet === pet.id;

                return (
                  <article
                    className={`pet-item ${selected ? "selected" : ""} ${!unlocked ? "locked" : ""}`}
                    key={pet.id}
                  >
                    <div className="pet-item-emoji">
                      {unlocked ? pet.animal : "🔒"}
                    </div>

                    <h3>{pet.name}</h3>

                    {unlocked ? (
                      <p>
                        {selected ? "น้องที่เลือกอยู่ 💗" : "ปลดล็อกแล้ว"}
                      </p>
                    ) : (
                      <p>ปลดล็อกเมื่อ Level {pet.unlockLevel}</p>
                    )}

                    <button
                      type="button"
                      onClick={() => choosePet(pet)}
                      disabled={!unlocked || selected || saving}
                    >
                      {selected
                        ? "Selected ✓"
                        : unlocked
                          ? "Choose Pet"
                          : "Locked 🔒"}
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
        </>
      )}
    </main>
  );
}

export default Pets;
