
import { getData, saveData } from "./storage";

// โหลด XP จาก LocalStorage
export async function loadUserXP() {
  const currentUser = getData("currentUser", null);

  if (!currentUser) {
    throw new Error("กรุณาเข้าสู่ระบบใหม่");
  }

  const xp = Math.max(0, Number(currentUser.xp) || 0);

  // อัปเดตค่า XP ให้ตรงกันในข้อมูลผู้ใช้
  const updatedUser = {
    ...currentUser,
    xp,
  };

  saveData("currentUser", updatedUser);

  // อัปเดต XP ในรายการผู้ใช้ด้วย
  const users = getData("users", []);
  const updatedUsers = users.map((user) =>
    user.id === currentUser.id
      ? { ...user, xp }
      : user
  );

  saveData("users", updatedUsers);

  // เก็บค่าเดิมไว้เพื่อให้ส่วนอื่นของโปรเจกต์ที่ใช้อยู่ยังทำงานได้
  localStorage.setItem("studyXP", String(xp));

  return xp;
}
