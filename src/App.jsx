import React, { useState, useEffect } from 'react';
import { initializeApp } from "firebase/app";
import { 
  getFirestore, collection, addDoc, onSnapshot, 
  query, orderBy, deleteDoc, doc 
} from "firebase/firestore";

const CLASS_OPTIONS = ["1001", "1002", "1003", "1004", "1005", "1006", "1007", "1101", "1102", "1103", "1104", "1105", "1106", "1107", "1201", "1202", "1203", "1204", "1205", "1206", "1207"];
const LESSON_OPTIONS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

// חיבור למסד הנתונים שלך ב-Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCs1DxWy3WdEsuTM04NPsKfACmRyZAStrk",
  authDomain: "focus-2026-by-yousif-shbat.firebaseapp.com",
  projectId: "focus-2026-by-yousif-shbat",
  storageBucket: "focus-2026-by-yousif-shbat.firebasestorage.app",
  messagingSenderId: "332667060761",
  appId: "1:332667060761:web:3236b3c7ae0a81218b6088"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export default function App() {
  // --- מערכת התחברות ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');

  // --- ניהול מצב האפליקציה ---
  const [currentTab, setCurrentTab] = useState('attendance');
  const [attendanceList, setAttendanceList] = useState([]);
  const [gradesList, setGradesList] = useState([]);
  const [studentsList, setStudentsList] = useState([]);
  const [teachersList, setTeachersList] = useState([]);

  // שדות נוכחות (נוסף שדה attLesson)
  const [attName, setAttName] = useState(''); 
  const [attClass, setAttClass] = useState(''); 
  const [attLesson, setAttLesson] = useState('');
  const [attDate, setAttDate] = useState(new Date().toISOString().split('T')[0]);
  
  const [gName, setGName] = useState(''); const [gClass, setGClass] = useState(''); const [gForm, setGForm] = useState(''); const [gScore, setGScore] = useState('');
  const [sFirstName, setSFirstName] = useState(''); const [sLastName, setSLastName] = useState(''); const [sId, setSId] = useState(''); const [sPhone, setSPhone] = useState('');
  const [tName, setTName] = useState(''); const [tSeniority, setTSeniority] = useState(''); const [tPhone, setTPhone] = useState('');

  // משיכת נתונים בזמן אמת מהענן (רק אם המשתמש מחובר)
  useEffect(() => {
    if (!isAuthenticated) return;

    const unsubAtt = onSnapshot(query(collection(db, "attendance"), orderBy("date", "desc")), snap => setAttendanceList(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubGrades = onSnapshot(query(collection(db, "grades"), orderBy("class")), snap => setGradesList(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubStudents = onSnapshot(collection(db, "students"), snap => setStudentsList(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubTeachers = onSnapshot(collection(db, "teachers"), snap => setTeachersList(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    
    return () => { unsubAtt(); unsubGrades(); unsubStudents(); unsubTeachers(); };
  }, [isAuthenticated]);

  // פונקציית התחברות (בשורה הזו משנים שם משתמש וסיסמה במידת הצורך)
  const handleLogin = (e) => {
    e.preventDefault();
    if (loginUser === 'yousif' && loginPass === 'math2026') {
      setIsAuthenticated(true);
      setLoginUser('');
      setLoginPass('');
    } else {
      alert('שם משתמש או סיסמה שגויים. נסה שוב.');
    }
  };

  // פונקציה לשמירת נתונים בענן
  const addToCloud = async (collName, data) => {
    try { 
      await addDoc(collection(db, collName), { ...data, timestamp: new Date().toISOString() }); 
    } catch (e) { 
      alert("שגיאה בשמירה בענן - אנא ודא שחוקי ה-Firebase מעודכנים"); 
      console.error(e);
    }
  };

  // פונקציה למחיקת נתונים מהענן
  const deleteFromCloud = async (collName, id) => {
    if (window.confirm("האם למחוק נתון זה לצמיתות מהענן?")) {
      await deleteDoc(doc(db, collName, id));
    }
  };

  // פונקציה לייצוא לאקסל
  const exportToExcel = (dataList, columnsConfig, reportName) => {
    if (dataList.length === 0) { alert("אין נתונים להפקה"); return; }
    const csvRows = [];
    const headers = columnsConfig.map(col => col.label);
    csvRows.push(headers.join(','));
    dataList.forEach(item => {
      const rowValues = columnsConfig.map(col => {
        let value = item[col.key] !== undefined && item[col.key] !== null ? item[col.key].toString() : '';
        value = value.replace(/"/g, '""');
        return `"${value}"`;
      });
      csvRows.push(rowValues.join(','));
    });
    const csvContent = '\uFEFF' + csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${reportName}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  // מסך התחברות (אם המשתמש לא מחובר)
  if (!isAuthenticated) {
    return (
      <div dir="rtl" style={{ backgroundColor: '#f3f4f6', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui, sans-serif' }}>
        <div style={{ backgroundColor: 'white', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)', width: '100%', maxWidth: '380px', textAlign: 'center' }}>
          <h1 style={{ color: '#111827', margin: '0 0 10px 0', fontSize: '32px' }}>מערכת ניהול כיתות חט"ע 2026/2027</h1>
          <p style={{ color: '#6b7280', marginBottom: '30px', fontSize: '15px' }}>יוסף שבאט</p>
          <p style={{ color: '#6b7280', marginBottom: '30px', fontSize: '15px' }}>אנא הזן פרטי זיהוי לכניסה למערכת</p>
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <input type="text" placeholder="שם משתמש" value={loginUser} onChange={e => setLoginUser(e.target.value)} style={{ padding: '12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '16px' }} required />
            <input type="password" placeholder="סיסמה" value={loginPass} onChange={e => setLoginPass(e.target.value)} style={{ padding: '12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '16px' }} required />
            <button type="submit" style={{ padding: '12px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer', marginTop: '10px' }}>התחבר 🔒</button>
          </form>
        </div>
      </div>
    );
  }

  // המסך הראשי של האפליקציה (לאחר התחברות)
  return (
    <div dir="rtl" style={{ backgroundColor: '#f3f4f6', minHeight: '100vh', margin: 0, padding: 0, fontFamily: 'system-ui, sans-serif' }}>
      <header style={{ backgroundColor: '#111827', padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', borderBottom: '4px solid #2563eb' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '26px', color: '#ffffff' }}>FOCUS 2026</h1>
          <span style={{ fontSize: '13px', color: '#9ca3af', display: 'block', marginTop: '2px' }}>מערכת ניהול בית ספרית מאוחדת</span>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button onClick={() => setCurrentTab('attendance')} style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 'bold', color: 'white', backgroundColor: currentTab === 'attendance' ? '#2563eb' : '#4b5563' }}>📅 נוכחות</button>
          <button onClick={() => setCurrentTab('grades')} style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 'bold', color: 'white', backgroundColor: currentTab === 'grades' ? '#2563eb' : '#4b5563' }}>📈 ציונים</button>
          <button onClick={() => setCurrentTab('students')} style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 'bold', color: 'white', backgroundColor: currentTab === 'students' ? '#2563eb' : '#4b5563' }}>🎓 תלמידים</button>
          <button onClick={() => setCurrentTab('teachers')} style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 'bold', color: 'white', backgroundColor: currentTab === 'teachers' ? '#2563eb' : '#4b5563' }}>👨‍🏫 מורים</button>
          
          <div style={{ width: '2px', height: '30px', backgroundColor: '#4b5563', margin: '0 10px' }}></div>
          
          <button onClick={() => setIsAuthenticated(false)} style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #ef4444', cursor: 'pointer', fontWeight: 'bold', color: '#ef4444', backgroundColor: 'transparent' }}>התנתק 🚪</button>
        </div>
      </header>

      <main style={{ maxWidth: '1200px', margin: '30px auto', padding: '0 20px' }}>
        
        {/* לשונית נוכחות */}
        {currentTab === 'attendance' && (
          <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
              <h2 style={{ color: '#111827', margin: 0, fontSize: '20px' }}>📅 ניהול נוכחות והיעדרות</h2>
              {/* עדכון הגדרות האקסל שיכיל גם עמודת שיעור */}
              <button onClick={() => exportToExcel(attendanceList, [{key: 'date', label: 'תאריך'}, {key: 'class', label: 'כיתה'}, {key: 'lesson', label: 'שיעור'}, {key: 'name', label: 'שם תלמיד'}], "דוח_נוכחות_בית_ספרי")} style={{ padding: '8px 16px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>📥 הפק דוח נוכחות</button>
            </div>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '25px', alignItems: 'center' }}>
              <input type="text" placeholder="שם התלמיד" value={attName} onChange={e => setAttName(e.target.value)} style={{ padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', minWidth: '160px' }}/>
              
              <select value={attClass} onChange={e => setAttClass(e.target.value)} style={{ padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', minWidth: '130px' }}>
                <option value="">בחר כיתה</option>
                {CLASS_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>

              {/* תפריט הבחירה החדש לבחירת שיעור 1 עד 9 */}
              <select value={attLesson} onChange={e => setAttLesson(e.target.value)} style={{ padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', minWidth: '130px' }}>
                <option value="">בחר שיעור</option>
                {LESSON_OPTIONS.map(l => <option key={l} value={l}>שיעור {l}</option>)}
              </select>

              <input type="date" value={attDate} onChange={e => setAttDate(e.target.value)} style={{ padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px' }} />
              
              <button onClick={() => { if(attName && attClass && attLesson) { addToCloud("attendance", { name: attName, class: attClass, lesson: attLesson, date: attDate }); setAttName(''); setAttLesson(''); } }} style={{ padding: '10px 24px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>שמור דיווח</button>
            </div>
            <table style={{ width: '100%', textAlign: 'right', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f9fafb' }}>
                  <th style={{ padding: '12px 16px', borderBottom: '2px solid #e5e7eb' }}>תאריך</th>
                  <th style={{ padding: '12px 16px', borderBottom: '2px solid #e5e7eb' }}>כיתה</th>
                  <th style={{ padding: '12px 16px', borderBottom: '2px solid #e5e7eb' }}>שיעור</th>
                  <th style={{ padding: '12px 16px', borderBottom: '2px solid #e5e7eb' }}>שם תלמיד</th>
                  <th style={{ padding: '12px 16px', borderBottom: '2px solid #e5e7eb' }}>פעולות</th>
                </tr>
              </thead>
              <tbody>
                {attendanceList.map(item => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <td style={{ padding: '12px 16px' }}>{item.date}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 'bold', color: '#1e3a8a' }}>{item.class}</td>
                    <td style={{ padding: '12px 16px', color: '#d97706', fontWeight: '500' }}>שיעור {item.lesson || 'N/A'}</td>
                    <td style={{ padding: '12px 16px' }}>{item.name}</td>
                    <td style={{ padding: '12px 16px' }}><button onClick={() => deleteFromCloud("attendance", item.id)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer' }}>מחק 🗑️</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* לשונית ציונים */}
        {currentTab === 'grades' && (
          <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
              <h2 style={{ color: '#111827', margin: 0, fontSize: '20px' }}>📈 מודול הזנת וריכוז ציונים</h2>
              <button onClick={() => exportToExcel(gradesList, [{key: 'class', label: 'כיתה'}, {key: 'name', label: 'שם תלמיד'}, {key: 'form', label: 'שאלון'}, {key: 'score', label: 'ציון'}], "ריכוז_ציונים_בית_ספרי")} style={{ padding: '8px 16px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>📥 הפק ריכוז ציונים</button>
            </div>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '25px', alignItems: 'center' }}>
              <input type="text" placeholder="שם התלמיד" value={gName} onChange={e => setGName(e.target.value)} style={{ padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', minWidth: '160px' }}/>
              <select value={gClass} onChange={e => setGClass(e.target.value)} style={{ padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', minWidth: '160px' }}>
                <option value="">בחר כיתה</option>
                {CLASS_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <input type="text" placeholder="שאלון" value={gForm} onChange={e => setGForm(e.target.value)} style={{ padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', width: '100px' }}/>
              <input type="number" placeholder="ציון" value={gScore} onChange={e => setGScore(e.target.value)} style={{ padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', width: '90px' }}/>
              <button onClick={() => { if(gName && gClass && gScore) { addToCloud("grades", { name: gName, class: gClass, form: gForm, score: Number(gScore) }); setGName(''); setGScore(''); setGForm(''); } }} style={{ padding: '10px 24px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>שמור ציון</button>
            </div>
            <table style={{ width: '100%', textAlign: 'right', borderCollapse: 'collapse' }}>
              <thead><tr style={{ backgroundColor: '#f9fafb' }}><th style={{ padding: '12px 16px', borderBottom: '2px solid #e5e7eb' }}>כיתה</th><th style={{ padding: '12px 16px', borderBottom: '2px solid #e5e7eb' }}>שם תלמיד</th><th style={{ padding: '12px 16px', borderBottom: '2px solid #e5e7eb' }}>שאלון</th><th style={{ padding: '12px 16px', borderBottom: '2px solid #e5e7eb' }}>ציון</th><th style={{ padding: '12px 16px', borderBottom: '2px solid #e5e7eb' }}>פעולות</th></tr></thead>
              <tbody>
                {gradesList.map(item => <tr key={item.id} style={{ borderBottom: '1px solid #f3f4f6' }}><td style={{ padding: '12px 16px', fontWeight: 'bold' }}>{item.class}</td><td style={{ padding: '12px 16px' }}>{item.name}</td><td style={{ padding: '12px 16px' }}>{item.form || 'כללי'}</td><td style={{ padding: '12px 16px', fontWeight: 'bold', color: '#16a34a' }}>{item.score}</td><td style={{ padding: '12px 16px' }}><button onClick={() => deleteFromCloud("grades", item.id)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer' }}>מחק 🗑️</button></td></tr>)}
              </tbody>
            </table>
          </div>
        )}

        {/* לשונית תלמידים */}
        {currentTab === 'students' && (
          <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
              <h2 style={{ color: '#111827', margin: 0, fontSize: '20px' }}>🎓 מאגר כרטיסי תלמידים</h2>
              <button onClick={() => exportToExcel(studentsList, [{key: 'firstName', label: 'שם פרטי'}, {key: 'lastName', label: 'שם משפחה'}, {key: 'id', label: 'תעודת זהות'}, {key: 'phone', label: 'טלפון'}], "ספר_תלמידים_מלא")} style={{ padding: '8px 16px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>📥 הפק ספר תלמידים</button>
            </div>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '25px', alignItems: 'center' }}>
              <input type="text" placeholder="שם פרטי" value={sFirstName} onChange={e => setSFirstName(e.target.value)} style={{ padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px' }}/>
              <input type="text" placeholder="שם משפחה" value={sLastName} onChange={e => setSLastName(e.target.value)} style={{ padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px' }}/>
              <input type="text" placeholder="תעודת זהות" value={sId} onChange={e => setSId(e.target.value)} style={{ padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px' }}/>
              <input type="text" placeholder="טלפון" value={sPhone} onChange={e => setSPhone(e.target.value)} style={{ padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px' }}/>
              <button onClick={() => { if(sFirstName && sLastName) { addToCloud("students", { firstName: sFirstName, lastName: sLastName, id: sId, phone: sPhone }); setSFirstName(''); setSLastName(''); setSId(''); setSPhone(''); } }} style={{ padding: '10px 24px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>הוסף למאגר</button>
            </div>
            <table style={{ width: '100%', textAlign: 'right', borderCollapse: 'collapse' }}>
              <thead><tr style={{ backgroundColor: '#f9fafb' }}><th style={{ padding: '12px 16px', borderBottom: '2px solid #e5e7eb' }}>שם מלא</th><th style={{ padding: '12px 16px', borderBottom: '2px solid #e5e7eb' }}>תעודת זהות</th><th style={{ padding: '12px 16px', borderBottom: '2px solid #e5e7eb' }}>טלפון</th><th style={{ padding: '12px 16px', borderBottom: '2px solid #e5e7eb' }}>פעולות</th></tr></thead>
              <tbody>
                {studentsList.map(item => <tr key={item.id} style={{ borderBottom: '1px solid #f3f4f6' }}><td style={{ padding: '12px 16px' }}>{item.firstName} {item.lastName}</td><td style={{ padding: '12px 16px' }}>{item.id}</td><td style={{ padding: '12px 16px' }}>{item.phone}</td><td style={{ padding: '12px 16px' }}><button onClick={() => deleteFromCloud("students", item.id)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer' }}>מחק 🗑️</button></td></tr>)}
              </tbody>
            </table>
          </div>
        )}

        {/* לשונית מורים */}
        {currentTab === 'teachers' && (
          <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
              <h2 style={{ color: '#111827', margin: 0, fontSize: '20px' }}>👨‍🏫 ניהול סגל המורים</h2>
              <button onClick={() => exportToExcel(teachersList, [{key: 'name', label: 'שם המורה'}, {key: 'seniority', label: 'שנות ותק'}, {key: 'phone', label: 'טלפון'}], "רשימת_סגל_מורים")} style={{ padding: '8px 16px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>📥 הפק רשימת סגל</button>
            </div>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '25px', alignItems: 'center' }}>
              <input type="text" placeholder="שם המורה" value={tName} onChange={e => setTName(e.target.value)} style={{ padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', minWidth: '160px' }}/>
              <input type="number" placeholder="שנות ותק" value={tSeniority} onChange={e => setTSeniority(e.target.value)} style={{ padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px' }}/>
              <input type="text" placeholder="טלפון" value={tPhone} onChange={e => setTPhone(e.target.value)} style={{ padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px' }}/>
              <button onClick={() => { if(tName) { addToCloud("teachers", { name: tName, seniority: Number(tSeniority), phone: tPhone }); setTName(''); setTSeniority(''); setTPhone(''); } }} style={{ padding: '10px 24px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>הוסף מורה</button>
            </div>
            <table style={{ width: '100%', textAlign: 'right', borderCollapse: 'collapse' }}>
              <thead><tr style={{ backgroundColor: '#f9fafb' }}><th style={{ padding: '12px 16px', borderBottom: '2px solid #e5e7eb' }}>שם המורה</th><th style={{ padding: '12px 16px', borderBottom: '2px solid #e5e7eb' }}>ותק</th><th style={{ padding: '12px 16px', borderBottom: '2px solid #e5e7eb' }}>טלפון</th><th style={{ padding: '12px 16px', borderBottom: '2px solid #e5e7eb' }}>פעולות</th></tr></thead>
              <tbody>
                {teachersList.map(item => <tr key={item.id} style={{ borderBottom: '1px solid #f3f4f6' }}><td style={{ padding: '12px 16px', fontWeight: 'bold' }}>{item.name}</td><td style={{ padding: '12px 16px' }}>{item.seniority} שנים</td><td style={{ padding: '12px 16px' }}>{item.phone}</td><td style={{ padding: '12px 16px' }}><button onClick={() => deleteFromCloud("teachers", item.id)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer' }}>מחק 🗑️</button></td></tr>)}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}