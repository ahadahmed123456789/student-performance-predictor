let modelData = null;
let radarChart = null;
let importanceChart = null;
let lastReportRows = null;

const els = {
  studyHours: document.getElementById("study_hours"),
  attendance: document.getElementById("attendance"),
  mentalHealth: document.getElementById("mental_health"),
  sleepHours: document.getElementById("sleep_hours"),
  partTimeJob: document.getElementById("part_time_job"),
  studyHoursVal: document.getElementById("study_hours_val"),
  attendanceVal: document.getElementById("attendance_val"),
  mentalHealthVal: document.getElementById("mental_health_val"),
  sleepHoursVal: document.getElementById("sleep_hours_val"),
  predictBtn: document.getElementById("predict-btn"),
  resultsSection: document.getElementById("results-section"),
  resScore: document.getElementById("res-score"),
  resGrade: document.getElementById("res-grade"),
  resDiff: document.getElementById("res-diff"),
  insightsList: document.getElementById("insights-list"),
  recommendationsList: document.getElementById("recommendations-list"),
  reportTbody: document.getElementById("report-tbody"),
  downloadCsvBtn: document.getElementById("download-csv-btn"),
  sidebarDownloadBtn: document.getElementById("sidebar-download-btn"),
  sidebarStatus: document.getElementById("sidebar-status"),
  metricsBadge: document.getElementById("model-metrics-badge"),
};

function getInputs() {
  const studyHours = parseFloat(els.studyHours.value);
  const attendance = parseFloat(els.attendance.value);
  const mentalHealth = parseInt(els.mentalHealth.value, 10);
  const sleepHours = parseFloat(els.sleepHours.value);
  const partTimeJob = els.partTimeJob.value;
  const ptjEncoded = partTimeJob === "Yes" ? 1 : 0;
  return { studyHours, attendance, mentalHealth, sleepHours, partTimeJob, ptjEncoded };
}

function updateLabelsAndRadar() {
  const { studyHours, attendance, mentalHealth, sleepHours } = getInputs();
  els.studyHoursVal.textContent = `${studyHours.toFixed(1)} hrs`;
  els.attendanceVal.textContent = `${attendance.toFixed(0)}%`;
  els.mentalHealthVal.textContent = `${mentalHealth} / 10`;
  els.sleepHoursVal.textContent = `${sleepHours.toFixed(1)} hrs`;

  const values = [
    (studyHours / 12) * 100,
    attendance,
    (mentalHealth / 10) * 100,
    (sleepHours / 12) * 100,
  ];

  if (radarChart) {
    radarChart.data.datasets[0].data = values;
    radarChart.update();
  }
}

function initRadarChart() {
  const ctx = document.getElementById("radarChart").getContext("2d");
  radarChart = new Chart(ctx, {
    type: "radar",
    data: {
      labels: ["Study Hours", "Attendance", "Mental Health", "Sleep"],
      datasets: [
        {
          label: "Your Profile (%)",
          data: [16.7, 80, 50, 58.3],
          backgroundColor: "rgba(102, 126, 234, 0.25)",
          borderColor: "#667eea",
          pointBackgroundColor: "#667eea",
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          min: 0,
          max: 100,
          ticks: { stepSize: 20 },
        },
      },
      plugins: {
        legend: { display: false },
      },
    },
  });
}

function predictTree(tree, features) {
  let node = 0;
  while (tree.children_left[node] !== -1) {
    const featIdx = tree.feature[node];
    if (features[featIdx] <= tree.threshold[node]) {
      node = tree.children_left[node];
    } else {
      node = tree.children_right[node];
    }
  }
  return tree.value[node];
}

function predictRandomForest(features) {
  if (!modelData || !modelData.trees) {
    throw new Error("Model not loaded yet.");
  }
  let sum = 0;
  for (const tree of modelData.trees) {
    sum += predictTree(tree, features);
  }
  const raw = sum / modelData.trees.length;
  return Math.max(0, Math.min(100, raw));
}

function getGrade(score) {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  return "D";
}

function renderImportanceChart() {
  const labels = modelData?.feature_labels?.slice(0, 4) || [
    "Study Hours",
    "Attendance",
    "Mental Health",
    "Sleep",
  ];
  const values = modelData?.feature_importances?.slice(0, 4) || [35, 30, 20, 15];

  const ctx = document.getElementById("importanceChart").getContext("2d");
  if (importanceChart) {
    importanceChart.destroy();
  }
  importanceChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Importance (%)",
          data: values,
          backgroundColor: ["#667eea", "#764ba2", "#f093fb", "#4facfe"],
          borderRadius: 6,
        },
      ],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
      },
      scales: {
        x: {
          beginAtZero: true,
          title: { display: true, text: "Importance (%)" },
        },
      },
    },
  });
}

function runPrediction() {
  const { studyHours, attendance, mentalHealth, sleepHours, partTimeJob, ptjEncoded } = getInputs();
  const prediction = predictRandomForest([
    studyHours,
    attendance,
    mentalHealth,
    sleepHours,
    ptjEncoded,
  ]);
  const grade = getGrade(prediction);
  const improvement = prediction - 60;

  els.resScore.textContent = `${prediction.toFixed(1)}/100`;
  els.resGrade.textContent = grade;
  els.resDiff.textContent = improvement > 0 ? `+${improvement.toFixed(1)}` : `${improvement.toFixed(1)}`;

  const insights = [];
  if (studyHours < 3) {
    insights.push(["warning", "⚠️ Study hours are below recommended. Try to study 4-5 hours daily."]);
  } else if (studyHours > 8) {
    insights.push(["warning", "⚠️ Over-studying detected! Balance is key. Take breaks."]);
  } else {
    insights.push(["success", "✅ Your study hours are well-balanced!"]);
  }

  if (attendance < 75) {
    insights.push(["warning", "⚠️ Low attendance alert! Aim for 80%+ attendance."]);
  } else {
    insights.push(["success", "✅ Great attendance! Keep it up!"]);
  }

  if (sleepHours < 6) {
    insights.push(["warning", "⚠️ Insufficient sleep. Get 7-8 hours for better performance."]);
  } else if (sleepHours > 9) {
    insights.push(["warning", "⚠️ Too much sleep might reduce productivity."]);
  } else {
    insights.push(["success", "✅ Perfect sleep schedule!"]);
  }

  if (mentalHealth <= 4) {
    insights.push(["warning", "⚠️ Consider stress management techniques or counseling."]);
  } else {
    insights.push(["success", "✅ Good mental health! Keep taking care of yourself!"]);
  }

  if (ptjEncoded === 1) {
    insights.push(["warning", "💼 Part-time job detected. Ensure work-study balance."]);
  }

  els.insightsList.innerHTML = insights
    .map(
      ([type, msg]) =>
        `<div class="insight-card ${type === "success" ? "success-card" : "warning-card"}">${msg}</div>`
    )
    .join("");

  const recs = [];
  if (studyHours < 4) recs.push("Increase study hours to 4-5 per day");
  if (attendance < 85) recs.push("Improve attendance to 85%+");
  if (sleepHours < 7) recs.push("Get at least 7 hours of sleep");
  if (mentalHealth < 6) recs.push("Focus on mental health through exercise/meditation");

  if (recs.length > 0) {
    els.recommendationsList.innerHTML = `<ol class="rec-list">${recs
      .map((r) => `<li>${r}</li>`)
      .join("")}</ol>`;
  } else {
    els.recommendationsList.innerHTML =
      `<div class="insight-card success-card">🎉 You're doing great! Keep maintaining these habits!</div>`;
  }

  lastReportRows = [
    ["Study Hours", studyHours, "4-5 hours"],
    ["Attendance", `${attendance}%`, "80%+"],
    ["Mental Health", mentalHealth, "7+"],
    ["Sleep", sleepHours, "7-8 hours"],
    ["Part-time Job", partTimeJob, "Balance work-study"],
    ["Predicted Score", `${prediction.toFixed(1)}/100`, `Grade ${grade}`],
  ];

  els.reportTbody.innerHTML = lastReportRows
    .map((row) => `<tr><td>${row[0]}</td><td>${row[1]}</td><td>${row[2]}</td></tr>`)
    .join("");

  renderImportanceChart();
  els.resultsSection.classList.remove("hidden");
  els.resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function downloadCsv() {
  if (!lastReportRows) {
    runPrediction();
  }
  const header = "Feature,Your Value,Recommendation\n";
  const body = lastReportRows.map((r) => r.join(",")).join("\n");
  const blob = new Blob([header + body], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  a.href = url;
  a.download = `performance_report_${today}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function init() {
  initRadarChart();
  [els.studyHours, els.attendance, els.mentalHealth, els.sleepHours].forEach((input) => {
    input.addEventListener("input", updateLabelsAndRadar);
  });
  updateLabelsAndRadar();

  try {
    const res = await fetch("model.json");
    modelData = await res.json();
    if (modelData?.metrics) {
      els.metricsBadge.textContent = `R²: ${modelData.metrics.r2} | MAE: ${modelData.metrics.mae}`;
    }
  } catch (err) {
    console.error("Failed to load model.json", err);
  }

  els.predictBtn.addEventListener("click", runPrediction);
  els.downloadCsvBtn.addEventListener("click", downloadCsv);
  els.sidebarDownloadBtn.addEventListener("click", () => {
    downloadCsv();
    els.sidebarStatus.textContent = "✅ Report downloaded!";
    els.sidebarStatus.classList.remove("hidden");
  });
}

init();
