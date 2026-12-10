/**
 * EduAI Client Application Controller (Enhanced)
 * Strictly enforces RBAC scoping (Parent = own kid only, Teacher = own class only, Admin = master),
 * provides rich Per-Exam question drilldown with teacher remarks and scanned sheets,
 * and cleanly separates K-12 Subject Counseling from the dedicated UPSC/Government Exam Portal.
 */

let currentUser = null;
let allUsers = [];
let scopedStudents = [];
let currentZoom = 1.0;

document.addEventListener("DOMContentLoaded", () => {
  initApp();
});

async function initApp() {
  await loadUsers();
  // Set default to Admin
  await selectUser("U_ADMIN");
}

// 1. User Management & Persona Switching
async function loadUsers() {
  try {
    const res = await fetch("/api/users");
    allUsers = await res.json();
    const sel = document.getElementById("userSelector");
    sel.innerHTML = "";

    // Group by B2B vs B2C
    const optGroupB2B = document.createElement("optgroup");
    optGroupB2B.label = "🏢 B2B School Enterprise (The Heritage Academy)";

    const optGroupB2C = document.createElement("optgroup");
    optGroupB2C.label = "🚀 B2C Direct Student & Aspirant Enrollment";

    allUsers.forEach(u => {
      const opt = document.createElement("option");
      opt.value = u.id;
      let label = u.full_name;
      if (u.role === "admin") label = `👔 [Admin] ${u.full_name}`;
      else if (u.role === "teacher") label = `👩‍🏫 [Class ${u.assigned_grade} Teacher] ${u.full_name}`;
      else if (u.role === "parent") label = `👨‍👩‍👧 [Parent] ${u.full_name}`;
      else if (u.role === "student_b2c") label = `🎒 [B2C Student] ${u.full_name}`;
      else if (u.role === "upsc_aspirant") label = `🏛️ [UPSC Aspirant] ${u.full_name}`;
      opt.innerText = label;

      if (u.business_model === "B2C") {
        optGroupB2C.appendChild(opt);
      } else {
        optGroupB2B.appendChild(opt);
      }
    });

    sel.appendChild(optGroupB2B);
    sel.appendChild(optGroupB2C);
  } catch (err) {
    console.error("Error loading users:", err);
  }
}

async function onUserChange(userId) {
  await selectUser(userId);
}

async function selectUser(userId) {
  const user = allUsers.find(u => u.id === userId) || allUsers[0];
  currentUser = user;

  // Update Header Badges
  const modeBadge = document.getElementById("portalModeBadge");
  const modeText = document.getElementById("portalModeText");
  const scopeBadge = document.getElementById("roleScopeBadge");

  if (user.business_model === "B2C") {
    modeBadge.className = "portal-mode-pill b2c-mode";
    modeText.innerText = "B2C Direct Enrollment: Independent Learner Portal";
  } else {
    modeBadge.className = "portal-mode-pill";
    modeText.innerText = "B2B School Enterprise: The Heritage International Academy";
  }

  // Update Scope Indicator
  if (user.role === "parent") {
    scopeBadge.innerHTML = `<span>🔒 Single Child View: ${user.linked_student_id} Only</span>`;
    scopeBadge.className = "role-scope-badge warning";
  } else if (user.role === "teacher") {
    scopeBadge.innerHTML = `<span>🔒 Grade ${user.assigned_grade} Classroom View Only</span>`;
    scopeBadge.className = "role-scope-badge blue";
  } else if (user.role === "upsc_aspirant") {
    scopeBadge.innerHTML = `<span>🏛️ UPSC Civil Services Track</span>`;
    scopeBadge.className = "role-scope-badge purple";
  } else {
    scopeBadge.innerHTML = `<span>🌐 Master School Visibility</span>`;
    scopeBadge.className = "role-scope-badge success";
  }

  // Dynamically update dashboard heading to match role & assigned grade
  const titleEl = document.getElementById("dashTitle");
  if (titleEl) {
    if (user.role === "teacher") {
      titleEl.innerText = `Grade ${user.assigned_grade}-A Classroom Intelligence`;
    } else if (user.role === "admin") {
      titleEl.innerText = "School-Wide Longitudinal & Cohort Intelligence";
    } else if (user.role === "parent") {
      titleEl.innerText = `Parent Portal: Continuous Progress for ${user.linked_student_id}`;
    } else if (user.role === "student_b2c") {
      titleEl.innerText = `Independent Diagnostic Intelligence (${user.linked_student_id})`;
    } else {
      titleEl.innerText = `${user.full_name}'s Intelligence Dashboard`;
    }
  }

  // Pre-set student class filter to teacher's assigned grade or all
  const classFilter = document.getElementById("studentClassFilter");
  if (classFilter) {
    if (user.role === "teacher" && user.assigned_grade) {
      classFilter.value = String(user.assigned_grade);
    } else {
      classFilter.value = "all";
    }
  }

  // Apply Role-Based Navigation & Access Controls
  applyRoleAccessPermissions(user);

  // Load Scoped Data
  await loadStats();
  await loadScopedStudents();
  await loadExamDetail();
  await loadClassHeatmap();
  await loadCrossClassHandoff();
}

function applyRoleAccessPermissions(user) {
  const btnDashboard = document.getElementById("btnTabDashboard");
  const btnExamDetail = document.getElementById("btnTabExamDetail");
  const btnHandoff = document.getElementById("btnTabHandoff");
  const btnCounseling = document.getElementById("btnTabCounseling");
  const btnParent = document.getElementById("btnTabParent");
  const btnUPSC = document.getElementById("btnTabUPSC");
  const adminFilter = document.getElementById("adminClassFilterGroup");
  const studentPickerInExam = document.getElementById("examStudentSelectorContainer");
  const studentPickerInCounsel = document.getElementById("k12StudentPickerContainer");

  // Reset visibility
  [btnDashboard, btnExamDetail, btnHandoff, btnCounseling, btnParent, btnUPSC].forEach(b => b.style.display = "inline-flex");
  const studentSearchInHandoff = document.getElementById("handoffStudentSearchContainer");
  const studentPickerInHandoff = document.getElementById("handoffStudentPickerContainer");
  const transitionFilterInHandoff = document.getElementById("handoffTransitionFilter");
  const scopeBadgeInHandoff = document.getElementById("handoffScopeBadge");

  if (user.role === "parent") {
    // Parent sees ONLY their child: Hide class rosters, error heatmaps, and UPSC track
    btnDashboard.style.display = "none";
    btnUPSC.style.display = "none";
    if (studentPickerInExam) studentPickerInExam.style.display = "none";
    if (studentPickerInCounsel) studentPickerInCounsel.style.display = "none";
    if (studentSearchInHandoff) studentSearchInHandoff.style.display = "none";
    if (studentPickerInHandoff) studentPickerInHandoff.style.display = "none";
    if (scopeBadgeInHandoff) scopeBadgeInHandoff.innerText = `🔒 Child Scope: ${user.linked_student_id}`;
    navigateTab("parent-portal");
  } else if (user.role === "teacher") {
    // Teacher sees their assigned class only
    btnParent.style.display = "none";
    btnUPSC.style.display = "none";
    if (adminFilter) adminFilter.style.display = "none";
    if (studentPickerInExam) studentPickerInExam.style.display = "flex";
    if (studentPickerInCounsel) studentPickerInCounsel.style.display = "flex";
    if (studentSearchInHandoff) studentSearchInHandoff.style.display = "flex";
    if (studentPickerInHandoff) studentPickerInHandoff.style.display = "flex";
    if (transitionFilterInHandoff) {
      if (user.assigned_grade === 7) transitionFilterInHandoff.value = "7-8";
      else if (user.assigned_grade === 9) transitionFilterInHandoff.value = "8-9";
      else transitionFilterInHandoff.value = "all";
    }
    navigateTab("dashboard");
  } else if (user.role === "upsc_aspirant") {
    // Dedicated UPSC Track: Hide K-12 tabs
    btnDashboard.style.display = "none";
    btnHandoff.style.display = "none";
    btnParent.style.display = "none";
    btnCounseling.style.display = "none";
    navigateTab("upsc-portal");
    loadUPSCPortal();
  } else if (user.role === "student_b2c") {
    // B2C Student: Sees personal exam drilldown & K-12 counseling & continuity
    btnDashboard.style.display = "none";
    btnParent.style.display = "none";
    btnUPSC.style.display = "none";
    if (studentPickerInExam) studentPickerInExam.style.display = "none";
    if (studentPickerInCounsel) studentPickerInCounsel.style.display = "none";
    if (studentSearchInHandoff) studentSearchInHandoff.style.display = "none";
    if (studentPickerInHandoff) studentPickerInHandoff.style.display = "none";
    if (scopeBadgeInHandoff) scopeBadgeInHandoff.innerText = `👤 Self: ${user.linked_student_id}`;
    navigateTab("exam-detail");
  } else {
    // Admin / Principal: Full Master access
    if (adminFilter) adminFilter.style.display = "flex";
    if (studentPickerInExam) studentPickerInExam.style.display = "flex";
    if (studentPickerInCounsel) studentPickerInCounsel.style.display = "flex";
    if (studentSearchInHandoff) studentSearchInHandoff.style.display = "flex";
    if (studentPickerInHandoff) studentPickerInHandoff.style.display = "flex";
    if (transitionFilterInHandoff) transitionFilterInHandoff.value = "all";
    navigateTab("dashboard");
  }
}

// 2. Navigation
function navigateTab(tabId) {
  document.querySelectorAll(".tab-view").forEach(el => el.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(el => el.classList.remove("active"));

  const target = document.getElementById(`view-${tabId}`);
  if (target) target.classList.add("active");

  const btnMap = {
    "dashboard": "btnTabDashboard",
    "exam-detail": "btnTabExamDetail",
    "handoff": "btnTabHandoff",
    "k12-counseling": "btnTabCounseling",
    "parent-portal": "btnTabParent",
    "upsc-portal": "btnTabUPSC"
  };
  const btn = document.getElementById(btnMap[tabId]);
  if (btn) btn.classList.add("active");

  if (tabId === "handoff") {
    loadStudentHandoff();
  }
}

// 3. Stats & Scoped KPIs
async function loadStats() {
  if (!currentUser) return;
  try {
    const res = await fetch(`/api/stats?user_id=${currentUser.id}`);
    const data = await res.json();

    if (currentUser.role === "parent") {
      document.getElementById("kpiLabel1").innerText = "Linked Child";
      document.getElementById("kpiVal1").innerText = currentUser.linked_student_id;
      document.getElementById("kpiLabel2").innerText = "Current Grade Average";
      document.getElementById("kpiVal2").innerText = `${data.current_grade_average}%`;
      document.getElementById("kpiLabel3").innerText = "Total Exams Taken";
      document.getElementById("kpiVal3").innerText = `${data.total_exams_taken} Exams`;
      document.getElementById("kpiLabel4").innerText = "AI Home Action Items";
      document.getElementById("kpiVal4").innerText = `${data.active_interventions} Active`;
    } else if (currentUser.role === "teacher") {
      document.getElementById("kpiLabel1").innerText = `Grade ${currentUser.assigned_grade} Enrolled`;
      document.getElementById("kpiVal1").innerText = data.class_students;
      document.getElementById("kpiLabel2").innerText = "Class Average";
      document.getElementById("kpiVal2").innerText = `${data.class_average}%`;
      document.getElementById("kpiLabel3").innerText = "Class Evaluations";
      document.getElementById("kpiVal3").innerText = "180 Exams";
      document.getElementById("kpiLabel4").innerText = "AI Diagnostics Logged";
      document.getElementById("kpiVal4").innerText = `${data.class_diagnostics} Detected`;
    } else {
      document.getElementById("kpiLabel1").innerText = "School Enrollment";
      document.getElementById("kpiVal1").innerText = `${data.total_students} Students`;
      document.getElementById("kpiLabel2").innerText = "School-Wide Average";
      document.getElementById("kpiVal2").innerText = `${data.school_wide_average}%`;
      document.getElementById("kpiLabel3").innerText = "Total Exam Evaluations";
      document.getElementById("kpiVal3").innerText = `${data.total_exams_evaluated} Papers`;
      document.getElementById("kpiLabel4").innerText = "Question Error Records";
      document.getElementById("kpiVal4").innerText = `${data.total_question_logs} Items`;
    }
  } catch (err) {
    console.warn("Stats fetch failed:", err);
  }
}

// 4. Load Scoped Students & Populate Selectors with Unified 3-Filter Toolbar
async function loadScopedStudents(gradeFilter = null) {
  if (!currentUser) return;
  try {
    let url = `/api/students?user_id=${currentUser.id}`;
    if (gradeFilter && gradeFilter !== "all") {
      url += `&grade=${gradeFilter}`;
    }
    const res = await fetch(url);
    scopedStudents = await res.json();

    applyStudentFilters();
    populateStudentDropdowns(scopedStudents);

    // If parent, also populate the Parent Portal view
    if (currentUser.role === "parent") {
      renderParentPortal(scopedStudents[0]);
    }
  } catch (err) {
    console.error("Error loading scoped students:", err);
  }
}

function applyStudentFilters() {
  if (!scopedStudents || !Array.isArray(scopedStudents)) return;

  const searchInput = document.getElementById("studentSearchInput");
  const classFilter = document.getElementById("studentClassFilter");
  const subjectFilter = document.getElementById("studentSubjectFilter");
  const countBadge = document.getElementById("rosterCountBadge");

  const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
  const selectedClass = classFilter ? classFilter.value : "all";
  const selectedSubj = subjectFilter ? subjectFilter.value : "all";

  const filtered = scopedStudents.filter(s => {
    // 1. Name / Roll filter
    const matchesName = !query || 
      (s.full_name && s.full_name.toLowerCase().includes(query)) || 
      (s.roll_number && s.roll_number.toLowerCase().includes(query));

    // 2. Class / Grade filter (matches current grade or historical longitudinal grade record)
    let matchesClass = true;
    if (selectedClass !== "all") {
      const clsNum = parseInt(selectedClass, 10);
      matchesClass = (s.current_grade === clsNum) || (s.grade_averages && s.grade_averages[clsNum] !== undefined);
    }

    // 3. Subject filter (ensure student has records for the subject if specified)
    let matchesSubj = true;
    if (selectedSubj !== "all") {
      matchesSubj = s.subject_averages && s.subject_averages[selectedSubj] !== undefined;
    }

    return matchesName && matchesClass && matchesSubj;
  });

  if (countBadge) {
    countBadge.innerText = `${filtered.length} Student${filtered.length === 1 ? '' : 's'} Active`;
  }

  renderStudentRoster(filtered, selectedSubj, selectedClass);
}

function renderStudentRoster(students, activeSubject = "all", activeClass = "all") {
  const container = document.getElementById("studentRosterContainer");
  if (!container) return;
  container.innerHTML = "";

  if (!students || students.length === 0) {
    container.innerHTML = `
      <div style="padding: 32px 20px; color: var(--text-dim); text-align: center; border: 1px dashed var(--border); border-radius: var(--radius-md);">
        <div style="font-size: 2rem; margin-bottom: 8px;">🔍</div>
        <p style="font-weight: 500;">No students match the selected filter combination.</p>
        <span style="font-size: 0.8rem; color: var(--text-muted);">Try adjusting the name query, class grade, or subject focus.</span>
      </div>`;
    return;
  }

  students.forEach(s => {
    const card = document.createElement("div");
    card.className = "student-card";
    card.style.cursor = "pointer";
    card.onclick = () => {
      const examSel = document.getElementById("examDetailStudentSelect");
      if (examSel) examSel.value = s.id;
      
      // If a specific subject is filtered, synchronize exam detail view to it
      if (activeSubject !== "all" && typeof switchSubject === "function") {
        switchSubject(activeSubject);
      }
      if (typeof loadExamDetail === "function") loadExamDetail();
      if (typeof navigateTab === "function") navigateTab("exam-detail");
    };

    // Calculate contextual score based on active subject or active class
    let displayScore = s.current_avg;
    let scoreLabel = "Overall";
    let subjIcon = "📊";

    if (activeSubject !== "all" && s.subject_averages && s.subject_averages[activeSubject] !== undefined) {
      displayScore = s.subject_averages[activeSubject];
      scoreLabel = activeSubject;
      subjIcon = activeSubject === "Maths" ? "📐" : (activeSubject === "English" ? "📖" : "🔬");
    } else if (activeClass !== "all" && s.grade_averages && s.grade_averages[activeClass] !== undefined) {
      displayScore = s.grade_averages[activeClass];
      scoreLabel = `Grade ${activeClass}`;
    }

    const statusBadge = displayScore >= 85
      ? '<span class="badge success">Mastery</span>'
      : (displayScore >= 70 ? '<span class="badge blue">On Track</span>' : '<span class="badge danger">Intervention Needed</span>');

    // Contextual cognitive friction gap
    let frictionSnippet = "Consistent progress";
    if (activeSubject !== "all" && s.critical_gaps_by_subject && s.critical_gaps_by_subject[activeSubject]) {
      frictionSnippet = s.critical_gaps_by_subject[activeSubject][0] || "Foundational fluency";
    } else if (s.critical_gaps && s.critical_gaps.length > 0) {
      frictionSnippet = s.critical_gaps[0];
    }

    card.innerHTML = `
      <div class="student-info">
        <div class="student-avatar">${s.full_name.split(" ").map(n=>n[0]).join("")}</div>
        <div class="student-details">
          <h4>${s.full_name}</h4>
          <div class="student-meta">
            <span>${s.roll_number}</span> · 
            <span>Class ${s.current_grade}</span> · 
            <span style="color: var(--accent); font-weight: 500;">${subjIcon} ${frictionSnippet}</span>
          </div>
        </div>
      </div>
      <div class="student-score">
        <div class="score-num" style="font-size: 1.15rem; font-weight: 700;">${displayScore}%</div>
        <div style="font-size: 0.7rem; color: var(--text-dim); margin-top: -2px; margin-bottom: 4px;">${scoreLabel}</div>
        ${statusBadge}
      </div>
    `;
    container.appendChild(card);
  });
}

function filterStudents(query) {
  const searchInput = document.getElementById("studentSearchInput");
  if (searchInput) searchInput.value = query;
  applyStudentFilters();
}

function filterAdminGrade(grade) {
  const classFilter = document.getElementById("studentClassFilter");
  if (classFilter) classFilter.value = grade;
  applyStudentFilters();
}

function populateStudentDropdowns(students) {
  const examSel = document.getElementById("examDetailStudentSelect");
  const counselSel = document.getElementById("k12StudentSelect");
  const modalSel = document.getElementById("modalStudentSelect");
  const handoffSel = document.getElementById("handoffStudentSelect");

  [examSel, counselSel, modalSel, handoffSel].forEach(sel => {
    if (!sel) return;
    sel.innerHTML = "";
    students.forEach(s => {
      const opt = document.createElement("option");
      opt.value = s.id;
      opt.innerText = `${s.full_name} (${s.roll_number}) - Gr ${s.current_grade}`;
      sel.appendChild(opt);
    });
  });
}

let selectedSubject = "Maths";

function switchSubject(subject) {
  selectedSubject = subject;
  ["btnSubjMaths", "btnSubjEnglish", "btnSubjScience"].forEach(btnId => {
    const el = document.getElementById(btnId);
    if (el) el.classList.remove("active");
  });
  if (subject === "Maths") document.getElementById("btnSubjMaths")?.classList.add("active");
  else if (subject === "English") document.getElementById("btnSubjEnglish")?.classList.add("active");
  else if (subject === "Science") document.getElementById("btnSubjScience")?.classList.add("active");
  
  loadExamDetail();
}

// 5. PER-EXAM DETAILED DRILLDOWN (The Core Feature!)
async function loadExamDetail() {
  if (!currentUser) return;

  let studentId = document.getElementById("examDetailStudentSelect")?.value;
  if (!studentId || currentUser.role === "parent" || currentUser.role === "student_b2c") {
    studentId = currentUser.linked_student_id || (scopedStudents[0] ? scopedStudents[0].id : "S03");
  }

  const grade = document.getElementById("examDetailGradeSelect")?.value || 9;
  const exam = document.getElementById("examDetailExamSelect")?.value || "UT-3";
  const subject = selectedSubject || "Maths";

  try {
    const res = await fetch(`/api/exams/detail?student_id=${studentId}&grade=${grade}&exam=${exam}&subject=${subject}&user_id=${currentUser.id}`);
    const data = await res.json();

    if (data.error) {
      alert(data.error);
      return;
    }

    const { student, summary, questions, documents, diagnosis, deep_dive } = data;

    // 1. Update Banner
    const bannerStudentName = document.getElementById("bannerStudentName");
    if (bannerStudentName) bannerStudentName.innerText = `${student.full_name} (Roll ${student.roll_number}) · Class ${grade}`;
    
    const bannerExamTitle = document.getElementById("bannerExamTitle");
    if (bannerExamTitle) bannerExamTitle.innerText = `Class ${grade} ${exam} — ${subject} Detailed Evaluation`;
    
    const bannerTeacherRemark = document.getElementById("bannerTeacherRemark");
    if (bannerTeacherRemark) bannerTeacherRemark.innerText = summary.teacher_remark || "Good effort. Review incorrect questions with the teacher.";
    
    const bannerScore = document.getElementById("bannerScore");
    if (bannerScore) bannerScore.innerText = summary.marks_obtained;
    
    const scoreOf = document.querySelector(".score-of");
    if (scoreOf) scoreOf.innerText = `/ ${summary.max_marks}`;
    
    const bannerPct = document.getElementById("bannerPct");
    if (bannerPct) bannerPct.innerText = `${summary.percentage}%`;

    // 2. Render Deep Subject Cognitive Breakdown (4 Domain Cards)
    renderDeepDive(deep_dive, subject);

    // 3. Update Scanned Paper Viewer with Multi-Page & PDF Navigation
    renderPaperViewer(documents, studentId, grade, exam, subject);

    // 4. Render Question-Level Evaluation Cards
    renderQuestionCards(questions || []);

  } catch (err) {
    console.error("Error loading exam detail:", err);
  }
}

let currentExamDocuments = [];
let currentDocIndex = 0;

function onGradeChange() {
  const grade = document.getElementById("examDetailGradeSelect")?.value || 9;
  const examSel = document.getElementById("examDetailExamSelect");
  if (!examSel) return;

  const currentVal = examSel.value;
  examSel.innerHTML = "";

  if (grade == 9) {
    examSel.innerHTML = `
      <option value="UT-3">Unit Test 3 (Verified Copy)</option>
      <option value="UT-4">Unit Test 4 (Verified Copy)</option>
      <option value="Final">Annual Final (Verified Copy)</option>
      <option value="UT-1">Unit Test 1 (Marks Ledger)</option>
      <option value="UT-2">Unit Test 2 (Marks Ledger)</option>
      <option value="Half-Yearly">Half-Yearly (Marks Ledger)</option>
    `;
    if (["UT-3", "UT-4", "Final", "UT-1", "UT-2", "Half-Yearly"].includes(currentVal)) {
      examSel.value = currentVal;
    } else {
      examSel.value = "UT-3";
    }
  } else {
    examSel.innerHTML = `
      <option value="UT-1">Unit Test 1 (Verified Copy)</option>
      <option value="UT-2">Unit Test 2 (Verified Copy)</option>
      <option value="UT-4">Unit Test 4 (Verified Copy)</option>
      <option value="Half-Yearly">Half-Yearly (Verified Copy)</option>
      <option value="Final">Annual Final (Verified Copy)</option>
      <option value="UT-3">Unit Test 3 (Marks Ledger)</option>
    `;
    if (["UT-1", "UT-2", "UT-4", "Half-Yearly", "Final", "UT-3"].includes(currentVal)) {
      examSel.value = currentVal;
    } else {
      examSel.value = "UT-1";
    }
  }

  loadExamDetail();
}

function renderPaperViewer(documents, studentId, grade, exam, subject) {
  currentExamDocuments = documents || [];
  currentDocIndex = 0;
  
  const imgElem = document.getElementById("scannedPaperImg");
  const fileNameElem = document.getElementById("paperViewerFileName");
  const noticeElem = document.getElementById("noScannedCopyNotice");
  const pageTabsCont = document.getElementById("paperViewerPageTabs");
  const pageCountElem = document.getElementById("viewerPageCount");
  const pdfLink = document.getElementById("btnOpenFullPdf");

  // Filter image pages and PDF strictly for this student and subject
  const imageDocs = currentExamDocuments.filter(d => d.file_type === "image" && d.student_id === studentId);
  const pdfDoc = currentExamDocuments.find(d => d.file_type === "pdf" && d.student_id === studentId);

  if (pdfDoc && pdfLink) {
    pdfLink.style.display = "inline-flex";
    pdfLink.href = `/api/file/${pdfDoc.file_name}`;
    pdfLink.innerText = `📄 Open Complete ${pdfDoc.file_name} ↗`;
  } else if (pdfLink) {
    pdfLink.style.display = "none";
  }

  if (imageDocs.length === 0) {
    // No scanned image on file for this specific exam
    if (imgElem) imgElem.style.display = "none";
    if (noticeElem) {
      noticeElem.style.display = "block";
      const btn = document.getElementById("btnSwitchToVerifiedExam");
      if (btn) {
        if (grade == 9) btn.setAttribute("data-target-exam", "UT-3");
        else btn.setAttribute("data-target-exam", "UT-1");
      }
    }
    if (pageTabsCont) pageTabsCont.style.display = "none";
    if (fileNameElem) fileNameElem.innerText = `Ledger Record: Grade ${grade} ${exam} (${subject})`;
    if (pageCountElem) pageCountElem.innerText = "Digital School Marks Ledger Record";
    return;
  }

  // Scanned images exist!
  if (noticeElem) noticeElem.style.display = "none";
  if (imgElem) imgElem.style.display = "block";

  // Sort image docs by page number (p1, p2, p3)
  imageDocs.sort((a, b) => a.file_name.localeCompare(b.file_name));

  if (pageTabsCont) {
    pageTabsCont.style.display = "flex";
    pageTabsCont.innerHTML = `<span style="font-size: 11px; font-weight: 700; color: var(--text-muted); margin-right: 6px;">PAGE:</span>`;
    
    imageDocs.forEach((doc, idx) => {
      const btn = document.createElement("button");
      btn.className = idx === 0 ? "tool-btn active-page-btn" : "tool-btn";
      const pMatch = doc.file_name.match(/_p(\d+)\.jpg/i);
      const pNum = pMatch ? pMatch[1] : (idx + 1);
      btn.innerText = `Page ${pNum}`;
      btn.onclick = () => selectPaperPage(idx, imageDocs);
      pageTabsCont.appendChild(btn);
    });

    if (pdfDoc) {
      const pdfBtn = document.createElement("a");
      pdfBtn.className = "tool-btn";
      pdfBtn.href = `/api/file/${pdfDoc.file_name}`;
      pdfBtn.target = "_blank";
      pdfBtn.innerText = "📄 View PDF";
      pageTabsCont.appendChild(pdfBtn);
    }
  }

  // Display page 1
  const activeDoc = imageDocs[0];
  if (activeDoc) {
    if (fileNameElem) fileNameElem.innerText = activeDoc.file_name;
    if (imgElem) imgElem.src = `/api/file/${activeDoc.file_name}`;
    if (pageCountElem) pageCountElem.innerText = `Page 1 of ${imageDocs.length} · Authentic Handwriting OCR Scan`;
  }
}

function selectPaperPage(idx, imageDocs) {
  currentDocIndex = idx;
  const activeDoc = imageDocs[idx];
  if (activeDoc) {
    const imgElem = document.getElementById("scannedPaperImg");
    const fileNameElem = document.getElementById("paperViewerFileName");
    const pageCountElem = document.getElementById("viewerPageCount");
    
    if (fileNameElem) fileNameElem.innerText = activeDoc.file_name;
    if (imgElem) imgElem.src = `/api/file/${activeDoc.file_name}`;
    if (pageCountElem) pageCountElem.innerText = `Page ${idx + 1} of ${imageDocs.length} · Authentic Handwriting OCR Scan`;
  }

  // Update button active state
  const pageTabsCont = document.getElementById("paperViewerPageTabs");
  if (pageTabsCont) {
    const btns = pageTabsCont.querySelectorAll("button");
    btns.forEach((b, i) => {
      if (i === idx) b.classList.add("active-page-btn");
      else b.classList.remove("active-page-btn");
    });
  }
}

function switchToVerifiedExam() {
  const btn = document.getElementById("btnSwitchToVerifiedExam");
  const target = btn ? btn.getAttribute("data-target-exam") : "UT-3";
  const examSel = document.getElementById("examDetailExamSelect");
  if (examSel) examSel.value = target || "UT-3";
  loadExamDetail();
}

function renderDeepDive(deep_dive, subject) {
  const titleElem = document.getElementById("deepDiveTitle");
  const badgeElem = document.getElementById("deepDiveBadge");
  const gridElem = document.getElementById("deepDiveGrid");

  if (!gridElem) return;

  if (titleElem) {
    if (subject === "English") titleElem.innerText = "English Linguistic & Grammatical Deep-Dive";
    else if (subject === "Science") titleElem.innerText = "Science Empirical & Conceptual Diagnostic";
    else titleElem.innerText = "Mathematics Algebraic & Step-Notation Diagnostics";
  }

  if (badgeElem && deep_dive) {
    badgeElem.innerText = deep_dive.primary_focus || "Cognitive Diagnostics";
  }

  gridElem.innerHTML = "";
  if (!deep_dive || !deep_dive.domains || deep_dive.domains.length === 0) {
    gridElem.innerHTML = `<div style="grid-column: 1/-1; padding: 20px; text-align: center; color: var(--text-muted);">No deep-dive domain breakdown available for this subject.</div>`;
    return;
  }

  deep_dive.domains.forEach(dom => {
    const card = document.createElement("div");
    card.className = "domain-card";

    let statusBadgeClass = "badge success";
    if (dom.status.includes("Friction") || dom.status.includes("Alert")) statusBadgeClass = "badge danger";
    else if (dom.status.includes("Attention") || dom.status.includes("Developing")) statusBadgeClass = "badge warning";

    let issuesHtml = "";
    if (dom.flagged_issues && dom.flagged_issues.length > 0) {
      const issueItems = dom.flagged_issues.map(iss => {
        let cleanExcerpt = (iss.excerpt || "")
          .replace(/~~(.*?)~~/g, '<span class="strike-word">$1</span>')
          .replace(/\[\[(.*?)\]\]/g, '<span class="red-marked">$1</span>');
        return `
          <div class="issue-item">
            <div class="issue-tag-badge">⚠️ ${iss.question || 'Flag'}: ${iss.tag || 'Misconception'}</div>
            <div class="issue-quote">${cleanExcerpt}</div>
            <div class="issue-rule">ℹ️ ${iss.rule || ''}</div>
          </div>
        `;
      }).join("");

      issuesHtml = `
        <div class="flagged-issues-box">
          <div style="font-size: 11px; font-weight: 700; color: var(--text-muted); margin-bottom: 6px;">FLAGGED EXAM EVIDENCE:</div>
          ${issueItems}
        </div>
      `;
    }

    card.innerHTML = `
      <div class="domain-card-header">
        <div class="domain-title-group">
          <span class="domain-icon">${dom.icon}</span>
          <span class="domain-title">${dom.title}</span>
        </div>
        <span class="${statusBadgeClass}">${dom.status}</span>
      </div>

      <div class="domain-meter-row">
        <span>Mastery:</span>
        <div class="meter-bg">
          <div class="meter-fill" style="width: ${dom.mastery_score}%;"></div>
        </div>
        <strong style="color: var(--accent-blue);">${dom.mastery_score}%</strong>
      </div>

      <p class="domain-summary">${dom.summary}</p>

      ${issuesHtml}

      <div class="action-row">
        <strong>👩‍🏫 Classroom Action:</strong> ${dom.bloom_remediation}
      </div>
      <div class="action-row home-action" style="margin-top: 8px;">
        <strong>👨‍👩‍👧 5-Min Parent Home Support:</strong> ${dom.home_parent_action}
      </div>
    `;

    gridElem.appendChild(card);
  });
}

function renderQuestionCards(questions) {
  const container = document.getElementById("questionsCardsList");
  const countBadge = document.getElementById("totalQuestionsBadge");

  if (countBadge) countBadge.innerText = `${questions.length} Questions Evaluated`;
  if (!container) return;

  container.innerHTML = "";
  if (questions.length === 0) {
    container.innerHTML = `<div style="text-align: center; padding: 24px; color: var(--text-dim);">No individual question evaluations found for this exam.</div>`;
    return;
  }

  questions.forEach(q => {
    const card = document.createElement("div");
    card.className = "q-card";

    let scoreClass = "full";
    if (q.marks === 0) scoreClass = "zero";
    else if (q.marks < q.max_marks) scoreClass = "partial";

    let markedText = q.answer_text_marked || q.answer_text_plain || "Attempted";
    markedText = markedText
      .replace(/~~(.*?)~~/g, '<span class="strike-word">$1</span>')
      .replace(/\[\[(.*?)\]\]/g, '<span class="red-marked">$1</span>');

    const tagsHtml = q.error_tags 
      ? q.error_tags.split(';').map(t => `<span class="error-pill">${t.trim()}</span>`).join(' ')
      : '<span class="badge success">Mastery</span>';

    card.innerHTML = `
      <div class="q-card-header">
        <span class="q-card-title">${q.question}</span>
        <span class="q-score-badge ${scoreClass}">${q.marks} / ${q.max_marks} Marks</span>
      </div>
      <div class="q-tags-row">
        ${tagsHtml}
      </div>
      <div class="q-excerpt-box">
        ${markedText}
      </div>
      <div class="q-diagnosis-text">
        <strong>💡 Cognitive Diagnosis:</strong> ${q.conceptual_diagnosis || 'Demonstrated correct conceptual methodology.'}
      </div>
    `;
    container.appendChild(card);
  });
}

// 6. Paper Viewer Zoom Controls
function zoomImage(factor) {
  currentZoom *= factor;
  currentZoom = Math.min(Math.max(0.6, currentZoom), 2.5);
  document.getElementById("scannedPaperImg").style.transform = `scale(${currentZoom})`;
}

function resetZoom() {
  currentZoom = 1.0;
  document.getElementById("scannedPaperImg").style.transform = `scale(1.0)`;
}

// 7. Class Error Heatmap
async function loadClassHeatmap() {
  try {
    const res = await fetch("/api/classes/CLS_C9/heatmap");
    const data = await res.json();
    const tbody = document.getElementById("heatmapTableBody");
    tbody.innerHTML = "";

    data.forEach(item => {
      const tr = document.createElement("tr");
      const sevClass = item.severity === "High" ? "badge danger" : "badge warning";
      tr.innerHTML = `
        <td><strong>${item.subject}</strong></td>
        <td>${item.topic}</td>
        <td><span class="${sevClass}">${item.students_affected} Students</span></td>
        <td><span class="badge blue">${item.prerequisite_source}</span></td>
        <td><em>${item.status}</em></td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error("Error loading heatmap:", err);
  }
}

// 8. Student-Centric Cross-Class Continuity & Longitudinal Trajectory
let currentStudentHandoffRecords = [];
let currentStudentHandoffStudent = null;
let currentSubjectPainPoints = [];

function onHandoffStudentChange(studentId) {
  loadStudentHandoff(studentId);
}

function applyHandoffFilters() {
  const searchInput = document.getElementById("handoffSearchInput");
  const transitionFilter = document.getElementById("handoffTransitionFilter");
  const subjectFilter = document.getElementById("handoffSubjectFilter");
  const studentSelect = document.getElementById("handoffStudentSelect");
  const scopeBadge = document.getElementById("handoffScopeBadge");

  const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
  const selectedTrans = transitionFilter ? transitionFilter.value : "all";
  const selectedSubj = subjectFilter ? subjectFilter.value : "all";

  // Filter student select dropdown if query is present
  if (scopedStudents && scopedStudents.length > 0 && studentSelect) {
    const prevVal = studentSelect.value;
    const matching = scopedStudents.filter(s => 
      !query || 
      (s.full_name && s.full_name.toLowerCase().includes(query)) || 
      (s.roll_number && s.roll_number.toLowerCase().includes(query))
    );

    studentSelect.innerHTML = "";
    matching.forEach(s => {
      const opt = document.createElement("option");
      opt.value = s.id;
      opt.innerText = `${s.full_name} (${s.roll_number}) - Gr ${s.current_grade}`;
      studentSelect.appendChild(opt);
    });

    if (matching.some(s => s.id === prevVal)) {
      studentSelect.value = prevVal;
    } else if (matching.length > 0) {
      studentSelect.value = matching[0].id;
      loadStudentHandoff(matching[0].id);
      return;
    }

    if (scopeBadge) {
      if (currentUser && currentUser.role === "parent") {
        scopeBadge.innerText = `🔒 Child Scope: ${currentUser.linked_student_id}`;
      } else if (currentUser && currentUser.role === "teacher") {
        scopeBadge.innerText = `🔒 Grade ${currentUser.assigned_grade} Scope (${matching.length} Students)`;
      } else {
        scopeBadge.innerText = `${matching.length} Student${matching.length === 1 ? '' : 's'} Active`;
      }
    }
  }

  // Filter subject focus across radar & pain points
  if (selectedSubj !== "all" && typeof switchRadarSubject === "function") {
    switchRadarSubject(selectedSubj);
  }
  if (currentSubjectPainPoints) {
    renderSubjectPainPoints(currentSubjectPainPoints, selectedSubj);
  }

  // Filter timeline transition records
  if (currentStudentHandoffRecords && currentStudentHandoffStudent) {
    renderHandoffRecordsTimeline(currentStudentHandoffRecords, currentStudentHandoffStudent, selectedTrans);
  }
}

async function loadStudentHandoff(targetStudentId = null) {
  if (!currentUser) return;

  let studentId = targetStudentId;
  if (!studentId) {
    if (currentUser.role === "parent") {
      studentId = currentUser.linked_student_id || "S01";
    } else {
      studentId = document.getElementById("handoffStudentSelect")?.value || (scopedStudents[0] ? scopedStudents[0].id : "S03");
    }
  }

  // Ensure dropdown reflects current student
  const sel = document.getElementById("handoffStudentSelect");
  if (sel && sel.value !== studentId) sel.value = studentId;

  try {
    const res = await fetch(`/api/students/${studentId}/handoff?user_id=${currentUser.id}`);
    const data = await res.json();

    if (data.error) {
      alert(data.error);
      return;
    }

    const { student, academic_trajectory, cohort_benchmarks, subject_pain_points, handoff_records } = data;

    // Cache current data for live filtering
    currentStudentHandoffRecords = handoff_records || [];
    currentStudentHandoffStudent = student;
    currentSubjectPainPoints = subject_pain_points || [];

    // Active filters
    const transFilter = document.getElementById("handoffTransitionFilter")?.value || "all";
    const subjFilter = document.getElementById("handoffSubjectFilter")?.value || "all";

    // 1. Update Header Tags & Executive Continuity Strip
    const activeTag = document.getElementById("handoffActiveStudentTag");
    if (activeTag) activeTag.innerText = `${student.full_name} (${student.roll_number}) · Class 9`;

    const chip = document.getElementById("handoffStudentChip");
    if (chip) chip.innerText = `Student: ${student.full_name}`;

    const headline = document.getElementById("handoffHeadlineText");
    if (headline) headline.innerText = `Class 7 ➔ Class 8 ➔ Class 9 Continuity & Cognitive Roadblock Handoff`;

    const g7Overall = academic_trajectory[7]?.Overall || 75;
    const g9Overall = academic_trajectory[9]?.Overall || 85;
    const velocity = Math.round((g9Overall - g7Overall) * 10) / 10;
    const velSign = velocity >= 0 ? "+" : "";

    const velBadge = document.getElementById("handoffVelocityBadge");
    if (velBadge) {
      velBadge.className = velocity >= 0 ? "badge success" : "badge danger";
      velBadge.innerText = `${velSign}${velocity}% 3-Year Academic Velocity`;
    }

    const curAvg = document.getElementById("handoffCurrentGradeAvg");
    if (curAvg) curAvg.innerText = `${g9Overall}%`;

    const scopeBadge = document.getElementById("handoffScopeBadge");
    if (scopeBadge) {
      if (currentUser.role === "parent") {
        scopeBadge.innerText = `🔒 Child Scope: ${currentUser.linked_student_id}`;
      } else if (currentUser.role === "teacher") {
        scopeBadge.innerText = `🔒 Grade ${currentUser.assigned_grade} Scope (${scopedStudents.length} Students)`;
      } else {
        scopeBadge.innerText = `${scopedStudents.length} Students Active`;
      }
    }

    // 2. Render Interactive SVG 3-Year Trajectory Graph
    renderTrajectoryChart(academic_trajectory, cohort_benchmarks);

    // 3. Render Cognitive Friction Intensity Meters
    renderFrictionMeters(subject_pain_points);

    // 3b. Render 5-Axis Subject Competency Radar & Longitudinal Learnability Profile
    currentHandoffRadarData = data.radar_data;
    currentHandoffLearnability = data.learnability_profile;
    const radarSubj = subjFilter !== "all" ? subjFilter : activeRadarSubject;
    renderSubjectRadar(radarSubj);
    renderLearnabilityProfile(data.learnability_profile);

    // 4. Render Deep Subject-by-Subject Pain Points & Interventions (Filtered by Subject)
    renderSubjectPainPoints(subject_pain_points, subjFilter);

    // 5. Render Formal Transition Records Timeline (Filtered by Stage)
    renderHandoffRecordsTimeline(handoff_records, student, transFilter);

  } catch (err) {
    console.error("Error loading student handoff:", err);
  }
}

function renderTrajectoryChart(trajectory, cohortBenchmarks) {
  const container = document.getElementById("handoffTrajectoryChartContainer");
  if (!container) return;

  const xCoords = { 7: 90, 8: 270, 9: 450 };
  const getY = (val) => {
    const clamped = Math.max(50, Math.min(100, val || 75));
    return 20 + (100 - clamped) * 3.2; // 100% -> 20px, 50% -> 180px
  };

  const getPointsStr = (subj) => {
    return [7, 8, 9].map(gr => {
      const val = trajectory[gr] ? (trajectory[gr][subj] || 75) : 75;
      return `${xCoords[gr]},${getY(val)}`;
    }).join(" ");
  };

  const getCohortPointsStr = () => {
    return [7, 8, 9].map(gr => {
      const val = cohortBenchmarks && cohortBenchmarks[gr] ? (cohortBenchmarks[gr].Maths || 81) : 81;
      return `${xCoords[gr]},${getY(val)}`;
    }).join(" ");
  };

  const mPts = getPointsStr("Maths");
  const ePts = getPointsStr("English");
  const sPts = getPointsStr("Science");
  const cPts = getCohortPointsStr();

  // Gridlines for 60%, 70%, 80%, 90%, 100%
  const gridLines = [60, 70, 80, 90, 100].map(pct => {
    const y = getY(pct);
    return `
      <line x1="50" y1="${y}" x2="500" y2="${y}" stroke="#edf2f7" stroke-dasharray="2,2" />
      <text x="42" y="${y + 4}" fill="#70757a" font-size="10" font-family="'JetBrains Mono', monospace" text-anchor="end">${pct}%</text>
    `;
  }).join("");

  // Grade labels on X axis
  const xLabels = `
    <text x="90" y="205" fill="#5f6368" font-size="11" font-weight="700" text-anchor="middle">Class 7 (Foundation)</text>
    <text x="270" y="205" fill="#5f6368" font-size="11" font-weight="700" text-anchor="middle">Class 8 (Pre-Algebra)</text>
    <text x="450" y="205" fill="#1a73e8" font-size="11" font-weight="800" text-anchor="middle">Class 9 (Current)</text>
  `;

  // Draw node circles with values
  const makeCircles = (subj, color) => {
    return [7, 8, 9].map(gr => {
      const val = trajectory[gr] ? (trajectory[gr][subj] || 75) : 75;
      const x = xCoords[gr];
      const y = getY(val);
      return `
        <circle cx="${x}" cy="${y}" r="5" fill="${color}" stroke="#ffffff" stroke-width="2">
          <title>${subj} Grade ${gr}: ${val}%</title>
        </circle>
        <text x="${x}" y="${y - 9}" fill="${color}" font-size="10" font-weight="800" font-family="'JetBrains Mono', monospace" text-anchor="middle">${val}%</text>
      `;
    }).join("");
  };

  const svgHtml = `
    <svg viewBox="0 0 540 220" preserveAspectRatio="xMidYMid meet">
      <!-- Gridlines -->
      ${gridLines}

      <!-- Cohort Baseline Curve -->
      <polyline points="${cPts}" fill="none" stroke="#80868b" stroke-width="1.5" stroke-dasharray="4,4" opacity="0.7" />

      <!-- Mathematics Trajectory (Google Blue) -->
      <polyline points="${mPts}" fill="none" stroke="#1a73e8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      ${makeCircles("Maths", "#1a73e8")}

      <!-- English Trajectory (Google Purple) -->
      <polyline points="${ePts}" fill="none" stroke="#8430ce" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      ${makeCircles("English", "#8430ce")}

      <!-- Science Trajectory (Google Green) -->
      <polyline points="${sPts}" fill="none" stroke="#1e8e3e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      ${makeCircles("Science", "#1e8e3e")}

      <!-- X Axis Labels -->
      ${xLabels}
    </svg>
  `;

  container.innerHTML = svgHtml;
}

function renderFrictionMeters(painPoints) {
  const container = document.getElementById("handoffFrictionMetersContainer");
  if (!container) return;
  container.innerHTML = "";

  (painPoints || []).forEach(p => {
    const item = document.createElement("div");
    item.className = "friction-meter-item";
    const fillColor = p.subject === "Maths" ? "#38bdf8" : (p.subject === "English" ? "#a855f7" : "#10b981");

    item.innerHTML = `
      <div class="friction-meter-header">
        <div class="friction-meter-title">
          <span>${p.icon}</span>
          <span>${p.subject} Cognitive Index</span>
        </div>
        <span class="badge ${p.badge_color}">${p.status}</span>
      </div>
      <div class="friction-meter-bg">
        <div class="friction-meter-fill" style="width: ${p.mastery_score}%; background: ${fillColor};"></div>
      </div>
      <div class="friction-meter-footer">
        <span>Mastery: <strong style="color: ${fillColor};">${p.mastery_score}%</strong></span>
        <span>Residual Friction: <strong style="color: var(--accent-rose);">${p.friction_score}%</strong></span>
        <span>${p.gaps.length} Flagged Hurdles</span>
      </div>
    `;
    container.appendChild(item);
  });
}

// 5-Axis Subject Competency Radar & Longitudinal Learnability Studio
let currentHandoffRadarData = null;
let currentHandoffLearnability = null;
let activeRadarSubject = "Maths";

function switchRadarSubject(subj) {
  activeRadarSubject = subj;
  ["btnRadarMaths", "btnRadarEnglish", "btnRadarScience"].forEach(id => {
    const btn = document.getElementById(id);
    if (!btn) return;
    if (id.toLowerCase().includes(subj.toLowerCase())) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  if (currentHandoffRadarData) {
    renderSubjectRadar(subj);
  }
  if (currentHandoffLearnability) {
    renderLearnabilityProfile(currentHandoffLearnability);
  }
}

function renderSubjectRadar(subj = "Maths") {
  const container = document.getElementById("radarSvgContainer");
  if (!container || !currentHandoffRadarData) return;
  const sData = currentHandoffRadarData[subj];
  if (!sData) return;

  const badge = document.getElementById("radarActiveSubjBadge");
  if (badge) {
    badge.innerText = `${sData.icon} ${sData.subject} (5-Axis Competency)`;
    badge.style.color = sData.theme_color;
  }
  const overallEl = document.getElementById("radarOverallScore");
  if (overallEl) {
    overallEl.innerText = `Subject Mastery: ${sData.overall_score}%`;
    overallEl.style.color = sData.theme_color;
  }

  // Draw 5-axis SVG spider radar chart
  const cx = 190;
  const cy = 175;
  const maxR = 105;
  const axes = sData.axes;
  const totalAxes = axes.length;

  // Grid levels at 20%, 40%, 60%, 80%, 100%
  const gridLevels = [0.2, 0.4, 0.6, 0.8, 1.0];
  let gridPolysHtml = "";

  gridLevels.forEach((level, idx) => {
    const pts = [];
    for (let i = 0; i < totalAxes; i++) {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / totalAxes;
      const r = maxR * level;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    const isOuter = idx === gridLevels.length - 1;
    gridPolysHtml += `
      <polygon points="${pts.join(" ")}" fill="none" stroke="${isOuter ? '#dadce0' : '#edf2f7'}" stroke-width="${isOuter ? '1.5' : '1'}" stroke-dasharray="${isOuter ? 'none' : '2,2'}" />
      <text x="${cx + 4}" y="${(cy - maxR * level + 4).toFixed(1)}" fill="#80868b" font-size="8" font-family="'JetBrains Mono', monospace">${Math.round(level * 100)}%</text>
    `;
  });

  // Spokes and axis labels
  let spokesHtml = "";
  let dataPoints = [];

  axes.forEach((axis, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / totalAxes;
    const endX = cx + maxR * Math.cos(angle);
    const endY = cy + maxR * Math.sin(angle);

    // Spoke line
    spokesHtml += `<line x1="${cx}" y1="${cy}" x2="${endX.toFixed(1)}" y2="${endY.toFixed(1)}" stroke="#dadce0" stroke-width="1" />`;

    // Label coordinates (offset outward)
    const labelR = maxR + 25;
    const labelX = cx + labelR * Math.cos(angle);
    const labelY = cy + labelR * Math.sin(angle);
    
    let textAnchor = "middle";
    if (Math.cos(angle) > 0.3) textAnchor = "start";
    else if (Math.cos(angle) < -0.3) textAnchor = "end";

    // Parameter label
    const shortName = axis.parameter.length > 24 ? axis.parameter.slice(0, 22) + "…" : axis.parameter;
    const isAgility = axis.parameter.includes("Learning Agility");

    spokesHtml += `
      <text x="${labelX.toFixed(1)}" y="${(labelY + 3).toFixed(1)}" fill="${isAgility ? '#b06000' : '#3c4043'}" font-size="9.5" font-weight="${isAgility ? '800' : '600'}" text-anchor="${textAnchor}">
        ${isAgility ? '⚡ ' : ''}${shortName}
      </text>
    `;

    // Data vertex point
    const scoreFrac = Math.max(0.1, Math.min(1.0, axis.score / 100));
    const dataR = maxR * scoreFrac;
    const dx = cx + dataR * Math.cos(angle);
    const dy = cy + dataR * Math.sin(angle);
    dataPoints.push({ x: dx, y: dy, score: axis.score, param: axis.parameter });
  });

  const polyPtsStr = dataPoints.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

  // Vertices dots and values
  let verticesHtml = "";
  dataPoints.forEach(p => {
    verticesHtml += `
      <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5" fill="${sData.theme_color}" stroke="#ffffff" stroke-width="2">
        <title>${p.param}: ${p.score}%</title>
      </circle>
      <text x="${p.x.toFixed(1)}" y="${(p.y - 8).toFixed(1)}" fill="${sData.theme_color}" font-size="10" font-weight="800" font-family="'JetBrains Mono', monospace" text-anchor="middle">
        ${p.score}%
      </text>
    `;
  });

  const svg = `
    <svg viewBox="0 0 380 340" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id="radarPolyGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${sData.theme_color}" stop-opacity="0.45" />
          <stop offset="100%" stop-color="${sData.theme_color}" stop-opacity="0.12" />
        </radialGradient>
      </defs>
      <!-- Concentric Web Grid -->
      ${gridPolysHtml}
      <!-- Spokes and Labels -->
      ${spokesHtml}
      <!-- Data Web Polygon -->
      <polygon points="${polyPtsStr}" fill="url(#radarPolyGrad)" stroke="${sData.theme_color}" stroke-width="2.5" stroke-linejoin="round" />
      <!-- Vertices Callouts -->
      ${verticesHtml}
    </svg>
  `;

  container.innerHTML = svg;

  // Render parameters breakdown progress list on right
  const paramListContainer = document.getElementById("radarParametersList");
  if (paramListContainer) {
    paramListContainer.innerHTML = "";
    axes.forEach(a => {
      const row = document.createElement("div");
      row.className = "radar-param-row";
      const isAgility = a.parameter.includes("Learning Agility");
      const paramColor = isAgility ? "var(--accent-amber)" : sData.theme_color;

      row.innerHTML = `
        <div class="radar-param-header">
          <span class="radar-param-name">${isAgility ? '⚡ ' : ''}${a.parameter}</span>
          <span class="radar-param-val" style="color: ${paramColor};">${a.score}%</span>
        </div>
        <div class="radar-param-bar-bg">
          <div class="radar-param-bar-fill" style="width: ${a.score}%; background: ${paramColor};"></div>
        </div>
        <div class="radar-param-desc">${a.description}</div>
      `;
      paramListContainer.appendChild(row);
    });
  }
}

function renderLearnabilityProfile(profile) {
  if (!profile) return;
  const pill = document.getElementById("learnabilityRatingPill");
  if (pill) pill.innerText = `${profile.learnability_rating} (${profile.overall_agility_score}/100)`;

  const remVel = document.getElementById("learnRemediationVelocity");
  if (remVel) remVel.innerText = profile.remediation_velocity;

  const retRate = document.getElementById("learnRetentionRate");
  if (retRate) retRate.innerText = profile.long_term_retention;

  const styleEl = document.getElementById("learnCognitiveStyle");
  if (styleEl) styleEl.innerText = profile.cognitive_archetype;

  const growthEl = document.getElementById("learnGrowthDelta");
  if (growthEl && profile.growth_by_subject) {
    growthEl.innerText = profile.growth_by_subject[activeRadarSubject] || "+10.2%";
  }

  const noteEl = document.getElementById("learnFeedbackNote");
  if (noteEl) noteEl.innerText = profile.feedback_responsiveness;
}

function renderSubjectPainPoints(painPoints, subjectFilter = "all") {
  const container = document.getElementById("handoffSubjectPainPointsGrid");
  if (!container) return;
  container.innerHTML = "";

  let list = painPoints || [];
  if (subjectFilter && subjectFilter !== "all") {
    list = list.filter(p => p.subject.toLowerCase() === subjectFilter.toLowerCase());
  }

  if (list.length === 0) {
    container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 24px; color: var(--text-muted); border: 1px dashed var(--border-default); border-radius: var(--radius-md);">No pain points found matching the selected subject focus.</div>`;
    return;
  }

  list.forEach(p => {
    const card = document.createElement("div");
    card.className = "subj-handoff-card";

    const deltaClass = p.growth_delta >= 0 ? "positive" : "negative";
    const deltaSign = p.growth_delta >= 0 ? "+" : "";

    const gapsHtml = p.gaps.map(g => `<div class="roadblock-chip"><span>⚠️</span> <div>${g}</div></div>`).join("");
    const obsHtml = p.teacher_observations.map(o => `<div>• ${o}</div>`).join("");
    const planHtml = p.day_one_action_plan.map(pl => `<div>• ${pl}</div>`).join("");

    card.innerHTML = `
      <div class="subj-handoff-header">
        <div class="subj-header-left">
          <span class="subj-handoff-icon">${p.icon}</span>
          <span class="subj-handoff-name">${p.subject} Continuity</span>
        </div>
        <span class="badge ${p.badge_color}">${p.status}</span>
      </div>

      <div class="score-progression-row">
        <div class="score-prog-pills-group">
          <span class="score-prog-pill">G7: <strong>${p.grade7_avg}%</strong></span>
          <span style="color: var(--text-dim);">➔</span>
          <span class="score-prog-pill">G8: <strong>${p.grade8_avg}%</strong></span>
          <span style="color: var(--text-dim);">➔</span>
          <span class="score-prog-pill">G9: <strong>${p.grade9_avg}%</strong></span>
        </div>
        <span class="growth-delta-badge ${deltaClass}">${deltaSign}${p.growth_delta}%</span>
      </div>

      <div class="roadblock-section-title">⚠️ Persistent Subject Pain Points</div>
      <div class="roadblock-tag-list">
        ${gapsHtml}
      </div>

      <div class="observations-callout">
        <strong>👨‍🏫 Historical Outgoing Teacher Notes:</strong>
        ${obsHtml}
      </div>

      <div class="action-plan-callout">
        <strong>🤖 Grade 9 Day-One Educator Action Plan:</strong>
        ${planHtml}
      </div>
    `;
    container.appendChild(card);
  });
}

function renderHandoffRecordsTimeline(records, student, transitionFilter = "all") {
  const container = document.getElementById("handoffCardsContainer");
  if (!container) return;
  container.innerHTML = "";

  let list = records || [];
  if (transitionFilter === "7-8") {
    list = list.filter(r => r.from_grade == 7 && r.to_grade == 8);
  } else if (transitionFilter === "8-9") {
    list = list.filter(r => r.from_grade == 8 && r.to_grade == 9);
  }

  if (list.length === 0) {
    container.innerHTML = `<div style="text-align: center; padding: 24px; color: var(--text-muted); border: 1px dashed var(--border-default); border-radius: var(--radius-md);">No formal historical handoff transitions found for the selected transition stage.</div>`;
    return;
  }

  list.forEach(item => {
    const card = document.createElement("div");
    card.className = "handoff-card";
    card.innerHTML = `
      <div class="handoff-card-header">
        <div>
          <div class="handoff-route">Grade ${item.from_grade} ➔ Grade ${item.to_grade} Handoff Transition (${item.academic_year})</div>
          <span class="panel-sub">Student: <strong>${student.full_name} (${student.roll_number})</strong></span>
        </div>
        <span class="badge blue">Verified School Record</span>
      </div>
      <div class="handoff-grid">
        <div class="handoff-box">
          <div class="block-label">👨‍🏫 Outgoing Grade ${item.from_grade} Teacher Observations</div>
          <p style="white-space: pre-line;">${item.past_teacher_summary}</p>
        </div>
        <div class="handoff-box alert-box">
          <div class="block-label">⚠️ Persistent Cognitive Roadblocks to Watch</div>
          <p style="white-space: pre-line;">${item.persistent_roadblocks}</p>
        </div>
      </div>
      <div class="handoff-box ai-brief" style="margin-top: 14px;">
        <div class="block-label">🤖 EduAI Automated Handoff Brief for Grade ${item.to_grade} Educator</div>
        <p style="white-space: pre-line;">${item.ai_incoming_teacher_brief}</p>
      </div>
    `;
    container.appendChild(card);
  });
}

// 9. K-12 Subject / Stream Counseling (Separated for K-12!)
async function loadK12Counseling(studentId = null) {
  let sId = studentId || document.getElementById("k12StudentSelect").value;
  if (!sId || currentUser.role === "parent") {
    sId = currentUser.linked_student_id || "S01";
  }

  try {
    const res = await fetch(`/api/students/${sId}/k12-counseling?user_id=${currentUser.id}`);
    const data = await res.json();

    document.getElementById("k12StreamName").innerText = data.recommended_stream;
    const conf = Math.round((data.stream_confidence || 0.9) * 100);
    document.getElementById("k12Confidence").innerText = `${conf}%`;
    document.getElementById("k12ConfidenceBar").style.width = `${conf}%`;
    document.getElementById("k12CognitiveNarrative").innerText = data.cognitive_profile;

    document.getElementById("k12StemScore").innerText = `${data.stem_score}%`;
    document.getElementById("k12StemBar").style.width = `${data.stem_score}%`;

    document.getElementById("k12CommScore").innerText = `${data.commerce_score}%`;
    document.getElementById("k12CommBar").style.width = `${data.commerce_score}%`;

    document.getElementById("k12HumScore").innerText = `${data.humanities_score}%`;
    document.getElementById("k12HumBar").style.width = `${data.humanities_score}%`;

    // Electives
    const electivesCont = document.getElementById("k12ElectivesList");
    electivesCont.innerHTML = "";
    (data.recommended_electives || []).forEach(el => {
      const span = document.createElement("span");
      span.className = "elective-tag";
      span.innerText = `📘 ${el}`;
      electivesCont.appendChild(span);
    });

    // Careers
    const careersCont = document.getElementById("k12CareersList");
    careersCont.innerHTML = "";
    (data.career_pathways || []).forEach(car => {
      const item = document.createElement("div");
      item.className = "career-item";
      item.innerHTML = `<span>🎯</span> <div>${car}</div>`;
      careersCont.appendChild(item);
    });

  } catch (err) {
    console.error("Error loading K12 counseling:", err);
  }
}

// 10. Parent Portal View (Strictly Scoped)
async function renderParentPortal(student) {
  if (!student) return;
  document.getElementById("parentStudentNameBanner").innerText = `Parent of ${student.full_name} (Class 9)`;
  document.getElementById("parentSummaryHeadline").innerText = `"${student.full_name}'s Monthly Cognitive Clarity Report:"`;

  // Fetch student longitudinal history
  try {
    const res = await fetch(`/api/students/${student.id}/history?user_id=${currentUser.id}`);
    const history = await res.json();

    const c7 = history.filter(h => h.grade === 7);
    const c8 = history.filter(h => h.grade === 8);
    const c9 = history.filter(h => h.grade === 9);

    const avg7 = c7.length ? Math.round(c7.reduce((a,b)=>a+b.percentage, 0)/c7.length) : 88;
    const avg8 = c8.length ? Math.round(c8.reduce((a,b)=>a+b.percentage, 0)/c8.length) : 92;
    const avg9 = c9.length ? Math.round(c9.reduce((a,b)=>a+b.percentage, 0)/c9.length) : student.current_avg;

    document.getElementById("parentC7Avg").innerText = `${avg7}%`;
    document.getElementById("parentC8Avg").innerText = `${avg8}%`;
    document.getElementById("parentC9Avg").innerText = `${avg9}%`;

    // Populate Parent Actionable Bullets
    const container = document.getElementById("parentBulletsContainer");
    container.innerHTML = `
      <div class="p-bullet">
        <span class="p-icon">🌟</span>
        <div>
          <strong>Primary Strength:</strong>
          <p>${student.strengths && student.strengths.length ? student.strengths.join(", ") : 'Demonstrating consistent effort across all syllabus topics.'}</p>
        </div>
      </div>
      <div class="p-bullet">
        <span class="p-icon">⚠️</span>
        <div>
          <strong>Identified Learning Gap to Support:</strong>
          <p>${student.critical_gaps && student.critical_gaps.length ? student.critical_gaps.join("; ") : 'Minor calculation slips during timed examinations.'}</p>
        </div>
      </div>
      <div class="p-bullet">
        <span class="p-icon">🎯</span>
        <div>
          <strong>5-Minute Daily Home Activity:</strong>
          <p>Review one completed homework problem together every evening. Ask ${student.full_name.split(" ")[0]} to verbally explain step 2 of their solution without looking at the textbook.</p>
        </div>
      </div>
    `;

  } catch (err) {
    console.error("Error rendering parent portal:", err);
  }
}

// 11. Dedicated UPSC & Government Exam Portal (Separate B2C Model)
async function loadUPSCPortal() {
  try {
    const resProf = await fetch("/api/upsc/profile");
    const profile = await resProf.json();

    document.getElementById("upscGS1").innerText = `${profile.gs1_score} / 250`;
    document.getElementById("upscGS2").innerText = `${profile.gs2_score} / 250`;
    document.getElementById("upscGS4").innerText = `${profile.gs4_score} / 250`;
    document.getElementById("upscEssay").innerText = `${profile.essay_score} / 250`;

    const resEvals = await fetch("/api/upsc/evaluations");
    const evals = await resEvals.json();
    const container = document.getElementById("upscEvalListContainer");
    container.innerHTML = "";

    evals.forEach(ev => {
      const card = document.createElement("div");
      card.className = "upsc-eval-card";
      card.innerHTML = `
        <div class="upsc-eval-card-header">
          <h4>[${ev.paper_type}] ${ev.question_title}</h4>
          <span class="badge success">${ev.marks_obtained} / ${ev.max_marks}</span>
        </div>
        <div class="rubric-grid">
          <div class="rubric-item">
            <strong>Introduction & Constitutional Hook</strong>
            ${ev.introduction_rating}
          </div>
          <div class="rubric-item">
            <strong>Multi-Dimensional PESTLE Body</strong>
            ${ev.body_dimensions_rating}
          </div>
          <div class="rubric-item">
            <strong>Case Studies & Committees</strong>
            ${ev.case_studies_rating}
          </div>
          <div class="rubric-item">
            <strong>Conclusion & Constitutional Morality</strong>
            ${ev.conclusion_rating}
          </div>
        </div>
        <div class="eval-feedback-box">
          <strong>Evaluator Feedback:</strong> ${ev.evaluator_feedback}
        </div>
      `;
      container.appendChild(card);
    });

  } catch (err) {
    console.error("Error loading UPSC portal:", err);
  }
}

function openUPSCEvalModal() {
  document.getElementById("upscModal").classList.add("active");
}

function closeUPSCEvalModal() {
  document.getElementById("upscModal").classList.remove("active");
}

async function submitUPSCEval() {
  const paper = document.getElementById("upscModalPaper").value;
  const title = document.getElementById("upscModalTitle").value;
  const answer = document.getElementById("upscModalAnswer").value;

  try {
    const res = await fetch("/api/upsc/evaluate-answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        paper_type: paper,
        question_title: title,
        answer_text: answer
      })
    });
    const result = await res.json();
    closeUPSCEvalModal();
    loadUPSCPortal();
    alert(`UPSC Evaluation Complete! Score: ${result.marks_obtained}/${result.max_marks}\n${result.evaluator_feedback}`);
  } catch (err) {
    alert("Evaluation failed: " + err);
  }
}

// 12. Upload Modal & Ingestion
function openUploadModal() {
  document.getElementById("uploadModal").classList.add("active");
}

function closeUploadModal() {
  document.getElementById("uploadModal").classList.remove("active");
}

async function executeUploadAndAIAnalysis() {
  const studentId = document.getElementById("modalStudentSelect").value;
  const subject = document.getElementById("modalSubjectSelect").value;
  const examName = document.getElementById("modalExamName").value;

  const btn = document.getElementById("startUploadBtn");
  btn.disabled = true;
  btn.innerText = "Analyzing Handwriting...";

  const progCont = document.getElementById("uploadProgressContainer");
  const progFill = document.getElementById("uploadBarFill");
  const statusTxt = document.getElementById("uploadStatusText");
  const pctTxt = document.getElementById("uploadPercentText");
  progCont.style.display = "block";

  progFill.style.width = "40%";
  pctTxt.innerText = "40%";
  statusTxt.innerText = "Gemini multimodal vision processing strokes...";

  await new Promise(r => setTimeout(r, 600));
  progFill.style.width = "85%";
  pctTxt.innerText = "85%";
  statusTxt.innerText = "Detecting prerequisite gaps & calculation errors...";

  try {
    const res = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        student_id: studentId,
        subject: subject,
        exam_name: examName,
        grade: 9
      })
    });
    const result = await res.json();

    progFill.style.width = "100%";
    pctTxt.innerText = "100%";
    statusTxt.innerText = "Diagnostic Analysis Complete!";

    await new Promise(r => setTimeout(r, 400));
    closeUploadModal();

    // Select the newly evaluated exam in the drilldown studio!
    if (document.getElementById("examDetailStudentSelect")) document.getElementById("examDetailStudentSelect").value = studentId;
    if (document.getElementById("examDetailExamSelect")) document.getElementById("examDetailExamSelect").value = examName;
    switchSubject(subject);
    navigateTab("exam-detail");

    btn.disabled = false;
    btn.innerText = "Run AI Cognitive Diagnostic";
  } catch (err) {
    alert("Upload failed: " + err);
    btn.disabled = false;
    btn.innerText = "Run AI Cognitive Diagnostic";
  }
}
