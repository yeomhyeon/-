/* ==========================================================================
   Shared mock data for AEDbot control system.
   All figures are illustrative demo data (no inspection/maintenance items).
   ========================================================================== */

// Status vocabulary (배치 로봇 상태) — NO inspection state.
const STATUS = {
  idle:     { key: "idle",     label: "대기중", cls: "s-idle" },
  dispatch: { key: "dispatch", label: "출동중", cls: "s-dispatch" },
  guide:    { key: "guide",    label: "안내중", cls: "s-guide" },
  return:   { key: "return",   label: "복귀중", cls: "s-return" },
  charge:   { key: "charge",   label: "충전중", cls: "s-charge" },
};

// Robot fleet across airports / subway stations / malls.
const ROBOTS = [
  { id: "AED-101", region: "seoul",   place: "서울역 대합실",        status: "guide",    battery: 76, temp: 24, x: 0, disp: 128 },
  { id: "AED-102", region: "seoul",   place: "강남역 지하 2층",      status: "idle",     battery: 94, temp: 23, x: 0, disp: 91  },
  { id: "AED-103", region: "seoul",   place: "코엑스 몰 센트럴",     status: "dispatch", battery: 61, temp: 26, x: 0, disp: 143 },
  { id: "AED-201", region: "incheon", place: "인천공항 T1 3층",      status: "idle",     battery: 88, temp: 22, x: 0, disp: 205 },
  { id: "AED-202", region: "incheon", place: "인천공항 T2 면세구역",  status: "return",   battery: 54, temp: 25, x: 0, disp: 176 },
  { id: "AED-203", region: "incheon", place: "김포공항 국내선",      status: "charge",   battery: 28, temp: 21, x: 0, disp: 84  },
  { id: "AED-301", region: "busan",   place: "부산역 광장",          status: "idle",     battery: 82, temp: 27, x: 0, disp: 67  },
  { id: "AED-302", region: "busan",   place: "센텀시티 신세계",      status: "guide",    battery: 70, temp: 26, x: 0, disp: 112 },
  { id: "AED-401", region: "daegu",   place: "동대구역 맞이방",      status: "idle",     battery: 90, temp: 24, x: 0, disp: 58  },
  { id: "AED-501", region: "gwangju", place: "광주송정역",          status: "charge",   battery: 33, temp: 23, x: 0, disp: 41  },
  { id: "AED-601", region: "daejeon", place: "대전역 중앙",          status: "idle",     battery: 79, temp: 25, x: 0, disp: 73  },
  { id: "AED-701", region: "jeju",    place: "제주공항 3층",         status: "dispatch", battery: 66, temp: 28, x: 0, disp: 96  },
];

// National map region coordinates (schematic, viewBox 0 0 380 520).
const REGIONS = {
  seoul:   { name: "서울·수도권", cx: 150, cy: 118 },
  incheon: { name: "인천·공항",   cx: 108, cy: 128 },
  daejeon: { name: "대전",        cx: 168, cy: 250 },
  daegu:   { name: "대구",        cx: 236, cy: 300 },
  gwangju: { name: "광주",        cx: 138, cy: 360 },
  busan:   { name: "부산",        cx: 268, cy: 372 },
  jeju:    { name: "제주",        cx: 120, cy: 486 },
};

// Live emergency events shown on national map (accent, pulsing).
const EMERGENCIES = [
  { region: "seoul",   place: "코엑스 몰 센트럴",  x: 156, y: 124, robot: "AED-103", eta: "1분 20초" },
  { region: "jeju",    place: "제주공항 3층",      x: 124, y: 480, robot: "AED-701", eta: "2분 05초" },
];

// Indoor floor plans — each facility places the robot in a DIFFERENT spot.
const INDOOR = {
  seoul: {
    title: "코엑스 몰 · 센트럴 플라자 (B1)",
    robot: { x: 300, y: 150 }, emergency: { x: 120, y: 90 },
    stat: { rescue: "12초", coverage: "98%", units: 3 },
  },
  incheon: {
    title: "인천국제공항 T1 · 3층 출국장",
    robot: { x: 120, y: 200 }, emergency: null,
    stat: { rescue: "9초", coverage: "99%", units: 4 },
  },
  busan: {
    title: "부산역 · 대합실 광장",
    robot: { x: 220, y: 80 }, emergency: null,
    stat: { rescue: "14초", coverage: "96%", units: 2 },
  },
  daegu: {
    title: "동대구역 · 맞이방",
    robot: { x: 160, y: 210 }, emergency: null,
    stat: { rescue: "16초", coverage: "94%", units: 1 },
  },
  jeju: {
    title: "제주국제공항 · 3층 게이트",
    robot: { x: 330, y: 130 }, emergency: { x: 200, y: 210 },
    stat: { rescue: "11초", coverage: "97%", units: 2 },
  },
};

// Live activity feed (dashboard).
const FEED = [
  { t: "지금",    c: "#ff4628", h: "AED-103", txt: "코엑스 몰 <b>응급 신고 접수</b> — 현장 출동 시작" },
  { t: "1분 전",  c: "#b25b00", h: "AED-101", txt: "서울역 현장 도착, <b>음성 사용법 안내</b> 진행 중" },
  { t: "4분 전",  c: "#1a8a4b", h: "AED-302", txt: "센텀시티 안내 완료 — 구급대 인계 <b>성공</b>" },
  { t: "9분 전",  c: "#1d6fd6", h: "AED-202", txt: "인천공항 T2 임무 종료, 스테이션 <b>복귀 중</b>" },
  { t: "12분 전", c: "#1a8a4b", h: "AED-701", txt: "제주공항 <b>쓰러진 승객 감지</b> — 자동 출동" },
  { t: "18분 전", c: "#6e6e73", h: "AED-201", txt: "인천공항 T1 순찰 완료, 대기 위치 복귀" },
  { t: "25분 전", c: "#1a8a4b", h: "AED-101", txt: "서울역 이전 임무 <b>도착 41초</b> 기록 달성" },
];

// Monthly dispatch volume (bar chart) — last 8 months.
const DISPATCH_MONTHLY = [
  { m: "12월", v: 182 }, { m: "1월", v: 205 }, { m: "2월", v: 176 }, { m: "3월", v: 221 },
  { m: "4월", v: 248 }, { m: "5월", v: 263 }, { m: "6월", v: 291 }, { m: "7월", v: 118 },
];

// Average arrival time trend (line chart, seconds) — last 8 months.
const ARRIVAL_TREND = [58, 55, 52, 49, 47, 44, 42, 41];

// Outcome distribution (donut).
const OUTCOMES = [
  { k: "구급대 인계 성공", v: 71, c: "#1a8a4b" },
  { k: "자발순환 회복(ROSC)", v: 18, c: "#ff4628" },
  { k: "안내 후 자체 처치", v: 8, c: "#b25b00" },
  { k: "오작동 신고 취소", v: 3, c: "#86868b" },
];

// Dispatch log table.
const LOGS = [
  { time: "07-02 14:22", robot: "AED-103", place: "코엑스 몰 센트럴",   type: "자동 감지", arrival: 62,  result: "진행중" },
  { time: "07-02 13:05", robot: "AED-302", place: "센텀시티 신세계",   type: "수동 신고", arrival: 78,  result: "성공" },
  { time: "07-02 11:48", robot: "AED-701", place: "제주공항 3층",      type: "자동 감지", arrival: 41,  result: "성공" },
  { time: "07-02 09:31", robot: "AED-202", place: "인천공항 T2",       type: "수동 신고", arrival: 55,  result: "성공" },
  { time: "07-01 22:14", robot: "AED-101", place: "서울역 대합실",     type: "자동 감지", arrival: 47,  result: "성공" },
  { time: "07-01 19:52", robot: "AED-201", place: "인천공항 T1",       type: "자동 감지", arrival: 39,  result: "성공" },
  { time: "07-01 16:07", robot: "AED-301", place: "부산역 광장",       type: "수동 신고", arrival: 88,  result: "지연" },
  { time: "07-01 12:40", robot: "AED-401", place: "동대구역 맞이방",   type: "자동 감지", arrival: 52,  result: "성공" },
  { time: "06-30 20:18", robot: "AED-102", place: "강남역 지하 2층",   type: "수동 신고", arrival: 64,  result: "성공" },
  { time: "06-30 15:33", robot: "AED-601", place: "대전역 중앙",       type: "자동 감지", arrival: 58,  result: "성공" },
];
