
const PREFIX = "studypaws_";

// อ่านข้อมูล
export function getData(key, defaultValue = null) {
  try {
    const value = localStorage.getItem(PREFIX + key);

    if (value === null) {
      return defaultValue;
    }

    return JSON.parse(value);
  } catch (error) {
    console.error(`Error reading ${key}:`, error);
    return defaultValue;
  }
}

// บันทึกข้อมูล
export function saveData(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Error saving ${key}:`, error);
    return false;
  }
}

// ลบข้อมูลตาม key
export function removeData(key) {
  localStorage.removeItem(PREFIX + key);
}

// ลบข้อมูล StudyPaws ทั้งหมด
export function clearStudyPawsData() {
  Object.keys(localStorage)
    .filter((key) => key.startsWith(PREFIX))
    .forEach((key) => localStorage.removeItem(key));
}

// สร้าง ID สำหรับข้อมูลแต่ละรายการ
export function createId() {
  return (
    Date.now().toString(36) +
    Math.random().toString(36).slice(2, 9)
  );
}
