import { checkAccess } from "./_auth.js";

const GLOBAL_HUBS = [
  { name: "서울·인천", code: "ICN", region: "동북아", lat: 37.56, lon: 126.97, dist: 250, limit: 20 },
  { name: "도쿄·태평양", code: "HND", region: "동북아", lat: 35.68, lon: 139.69, dist: 250, limit: 20 },
  { name: "베이징·화북", code: "PEK", region: "동북아", lat: 40.08, lon: 116.58, dist: 250, limit: 16 },
  { name: "홍콩·타이베이", code: "HKG", region: "동북아", lat: 22.31, lon: 113.92, dist: 250, limit: 18 },
  { name: "마닐라·남중국해", code: "MNL", region: "동남아·필리핀", lat: 14.51, lon: 121.02, dist: 250, limit: 20 },
  { name: "싱가포르", code: "SIN", region: "동남아·필리핀", lat: 1.35, lon: 103.82, dist: 250, limit: 18 },
  { name: "방콕·인도차이나", code: "BKK", region: "동남아·필리핀", lat: 13.69, lon: 100.75, dist: 250, limit: 18 },
  { name: "시드니·오세아니아", code: "SYD", region: "동남아·필리핀", lat: -33.86, lon: 151.20, dist: 250, limit: 16 },
  { name: "모스크바·러시아", code: "SVO", region: "러시아·유라시아", lat: 55.97, lon: 37.41, dist: 250, limit: 20 },
  { name: "상트페테르부르크", code: "LED", region: "러시아·유라시아", lat: 59.80, lon: 30.26, dist: 250, limit: 16 },
  { name: "이스탄불·흑해", code: "IST", region: "러시아·유라시아", lat: 41.27, lon: 28.75, dist: 250, limit: 20 },
  { name: "두바이·중동", code: "DXB", region: "중동", lat: 25.25, lon: 55.36, dist: 250, limit: 20 },
  { name: "뭄바이·인도양", code: "BOM", region: "중동", lat: 19.09, lon: 72.87, dist: 250, limit: 16 },
  { name: "요하네스버그·아프리카", code: "JNB", region: "중동", lat: -26.14, lon: 28.25, dist: 250, limit: 14 },
  { name: "런던·유럽", code: "LHR", region: "유럽", lat: 51.47, lon: -0.46, dist: 250, limit: 22 },
  { name: "프랑크푸르트", code: "FRA", region: "유럽", lat: 50.03, lon: 8.57, dist: 250, limit: 22 },
  { name: "마드리드·남유럽", code: "MAD", region: "유럽", lat: 40.47, lon: -3.57, dist: 250, limit: 16 },
  { name: "뉴욕·미동부", code: "JFK", region: "미주", lat: 40.64, lon: -73.78, dist: 250, limit: 22 },
  { name: "로스앤젤레스", code: "LAX", region: "미주", lat: 33.94, lon: -118.41, dist: 250, limit: 22 },
  { name: "상파울루·남미", code: "GRU", region: "미주", lat: -23.43, lon: -46.47, dist: 250, limit: 18 }
];

const AIRLINE_MAP = {
  KAL: ["대한항공", "🇰🇷", "대한민국"], AAR: ["아시아나항공", "🇰🇷", "대한민국"], JNA: ["진에어", "🇰🇷", "대한민국"],
  JJA: ["제주항공", "🇰🇷", "대한민국"], TWB: ["티웨이항공", "🇰🇷", "대한민국"], ABL: ["에어부산", "🇰🇷", "대한민국"],
  ASV: ["에어서울", "🇰🇷", "대한민국"], APZ: ["에어프레미아", "🇰🇷", "대한민국"], ESR: ["이스타항공", "🇰🇷", "대한민국"],
  PAL: ["필리핀항공", "🇵🇭", "필리핀"], CEB: ["세부퍼시픽", "🇵🇭", "필리핀"], APG: ["필리핀 에어아시아", "🇵🇭", "필리핀"],
  GAP: ["PAL 익스프레스", "🇵🇭", "필리핀"], RYS: ["로얄에어 필리핀", "🇵🇭", "필리핀"],
  AFL: ["아에로플로트", "🇷🇺", "러시아"], SBI: ["S7 항공", "🇷🇺", "러시아"], SDM: ["로시야 항공", "🇷🇺", "러시아"],
  SVR: ["우랄 항공", "🇷🇺", "러시아"], PBD: ["포베다 항공", "🇷🇺", "러시아"], UTA: ["유테이르", "🇷🇺", "러시아"],
  NWS: ["노드윈드", "🇷🇺", "러시아"], RFF: ["러시아 공군", "🇷🇺", "러시아"],
  ANA: ["전일본공수(ANA)", "🇯🇵", "일본"], JAL: ["일본항공(JAL)", "🇯🇵", "일본"], APJ: ["피치항공", "🇯🇵", "일본"],
  CCA: ["중국국제항공", "🇨🇳", "중국"], CES: ["중국동방항공", "🇨🇳", "중국"], CSN: ["중국남방항공", "🇨🇳", "중국"],
  CHH: ["하이난항공", "🇨🇳", "중국"], CPA: ["캐세이퍼시픽", "🇭🇰", "홍콩"], CAL: ["중화항공", "🇹🇼", "대만"],
  EVA: ["에바항공", "🇹🇼", "대만"], SJX: ["스타룩스항공", "🇹🇼", "대만"],
  SIA: ["싱가포르항공", "🇸🇬", "싱가포르"], TGW: ["스쿠트항공", "🇸🇬", "싱가포르"], THA: ["타이항공", "🇹🇭", "태국"],
  HVN: ["베트남항공", "🇻🇳", "베트남"], VJC: ["비엣젯항공", "🇻🇳", "베트남"], MAS: ["말레이시아항공", "🇲🇾", "말레이시아"],
  AXM: ["에어아시아", "🇲🇾", "말레이시아"], GIA: ["가루다인도네시아", "🇮🇩", "인도네시아"],
  UAE: ["에미레이트항공", "🇦🇪", "UAE"], ETD: ["에티하드항공", "🇦🇪", "UAE"], QTR: ["카타르항공", "🇶🇦", "카타르"],
  SVA: ["사우디아항공", "🇸🇦", "사우디아라비아"], THY: ["터키항공", "🇹🇷", "튀르키예"], AIC: ["에어인디아", "🇮🇳", "인도"],
  IGO: ["인디고항공", "🇮🇳", "인도"],
  BAW: ["영국항공", "🇬🇧", "영국"], DLH: ["루프트한자", "🇩🇪", "독일"], AFR: ["에어프랑스", "🇫🇷", "프랑스"],
  KLM: ["KLM 네덜란드항공", "🇳🇱", "네덜란드"], FIN: ["핀에어", "🇫🇮", "핀란드"], SAS: ["스칸디나비아항공", "🇸🇪", "스웨덴"],
  SWR: ["스위스국제항공", "🇨🇭", "스위스"], IBE: ["이베리아항공", "🇪🇸", "스페인"], ITY: ["ITA 항공", "🇮🇹", "이탈리아"],
  LOT: ["LOT 폴란드항공", "🇵🇱", "폴란드"], RYR: ["라이언에어", "🇮🇪", "아일랜드"], EZY: ["이지젯", "🇬🇧", "영국"],
  ASL: ["에어세르비아", "🇷🇸", "세르비아"],
  UAL: ["유나이티드항공", "🇺🇸", "미국"], DAL: ["델타항공", "🇺🇸", "미국"], AAL: ["아메리칸항공", "🇺🇸", "미국"],
  SWA: ["사우스웨스트", "🇺🇸", "미국"], FDX: ["페덱스(화물)", "🇺🇸", "미국"], UPS: ["UPS(화물)", "🇺🇸", "미국"],
  ACA: ["에어캐나다", "🇨🇦", "캐나다"], TAM: ["라탐 브라질", "🇧🇷", "브라질"], AMX: ["아에로멕시코", "🇲🇽", "멕시코"],
  QFA: ["콴타스항공", "🇦🇺", "호주"], ANZ: ["에어뉴질랜드", "🇳🇿", "뉴질랜드"], SAA: ["남아프리카항공", "🇿🇦", "남아공"],
  ETH: ["에티오피아항공", "🇪🇹", "에티오피아"], MSR: ["이집트항공", "🇪🇬", "이집트"]
};

const MIL_TYPES = new Set(["C17", "C130", "C30J", "KC135", "K35R", "KC46", "P8", "RC135", "R135", "E3CF", "E3TF", "E6B", "F16", "F15", "F18", "F35", "A400", "IL76", "TU95", "H60", "UH60", "H47", "V22", "B52", "T38", "T6", "C5M", "GLF5", "RQ4"]);

function detectNationality(a, cs, isMil) {
  const prefix = cs.slice(0, 3);
  if (AIRLINE_MAP[prefix]) {
    return { airlineName: AIRLINE_MAP[prefix][0], flag: AIRLINE_MAP[prefix][1], country: AIRLINE_MAP[prefix][2] };
  }
  const hex = parseInt(String(a.hex || "0"), 16);
  const reg = String(a.r || "").toUpperCase();
  // Military callsign prefixes first
  if (isMil) {
    if (/^(RCH|REACH|FORTE|NAVY|ARMY|AF[0-9]|CNV|SPAR|SAM|KING|SURF|ROPER|GRZLY|PAT)/.test(cs)) return { airlineName: "미군 군용기", flag: "🇺🇸", country: "미국" };
    if (/^(NATO|MMF)/.test(cs)) return { airlineName: "NATO 연합군", flag: "🇺🇳", country: "NATO" };
    if (/^(RRR|ASCOT|TARTN)/.test(cs)) return { airlineName: "영국 공군(RAF)", flag: "🇬🇧", country: "영국" };
    if (/^(GAF)/.test(cs)) return { airlineName: "독일 공군", flag: "🇩🇪", country: "독일" };
    if (/^(FAF|CTM)/.test(cs)) return { airlineName: "프랑스 공군", flag: "🇫🇷", country: "프랑스" };
    if (/^(RFF|RSD)/.test(cs)) return { airlineName: "러시아 공군", flag: "🇷🇺", country: "러시아" };
    if (/^(KAF|ROK)/.test(cs)) return { airlineName: "대한민국 공군", flag: "🇰🇷", country: "대한민국" };
    if (/^(JASDF|JCG)/.test(cs)) return { airlineName: "일본 자위대", flag: "🇯🇵", country: "일본" };
  }
  // Registration prefix
  if (reg.startsWith("HL")) return { airlineName: isMil ? "한국 군용기" : "한국 등록기", flag: "🇰🇷", country: "대한민국" };
  if (reg.startsWith("RP-")) return { airlineName: isMil ? "필리핀 군용기" : "필리핀 등록기", flag: "🇵🇭", country: "필리핀" };
  if (reg.startsWith("RA-") || reg.startsWith("RF-")) return { airlineName: isMil ? "러시아 군용기" : "러시아 등록기", flag: "🇷🇺", country: "러시아" };
  if (reg.startsWith("JA")) return { airlineName: isMil ? "일본 군용기" : "일본 등록기", flag: "🇯🇵", country: "일본" };
  if (reg.startsWith("B-")) return { airlineName: isMil ? "중국/대만 군용기" : "중화권 항공기", flag: "🇨🇳", country: "중국" };
  if (reg.startsWith("G-")) return { airlineName: isMil ? "영국 군용기" : "영국 등록기", flag: "🇬🇧", country: "영국" };
  if (reg.startsWith("D-")) return { airlineName: isMil ? "독일 군용기" : "독일 등록기", flag: "🇩🇪", country: "독일" };
  if (reg.startsWith("F-")) return { airlineName: isMil ? "프랑스 군용기" : "프랑스 등록기", flag: "🇫🇷", country: "프랑스" };
  if (reg.startsWith("TC-")) return { airlineName: isMil ? "튀르키예 군용기" : "튀르키예 등록기", flag: "🇹🇷", country: "튀르키예" };
  if (reg.startsWith("A6-")) return { airlineName: "UAE 항공기", flag: "🇦🇪", country: "UAE" };
  if (reg.startsWith("A7-")) return { airlineName: "카타르 항공기", flag: "🇶🇦", country: "카타르" };
  if (reg.startsWith("9V-")) return { airlineName: "싱가포르 항공기", flag: "🇸🇬", country: "싱가포르" };
  if (reg.startsWith("VH-")) return { airlineName: isMil ? "호주 군용기" : "호주 등록기", flag: "🇦🇺", country: "호주" };
  if (reg.startsWith("N") && /^N[0-9]/.test(reg)) return { airlineName: isMil ? "미국 군용기" : "미국 등록기", flag: "🇺🇸", country: "미국" };
  // ICAO 24-bit Hex ranges
  if (hex >= 0xA00000 && hex <= 0xAFFFFF) return { airlineName: isMil ? "미군 군용기" : "미국 항공기", flag: "🇺🇸", country: "미국" };
  if (hex >= 0x718000 && hex <= 0x71FFFF) return { airlineName: isMil ? "한국 군용기" : "한국 항공기", flag: "🇰🇷", country: "대한민국" };
  if (hex >= 0x758000 && hex <= 0x75FFFF) return { airlineName: isMil ? "필리핀 군용기" : "필리핀 항공기", flag: "🇵🇭", country: "필리핀" };
  if (hex >= 0x100000 && hex <= 0x1FFFFF) return { airlineName: isMil ? "러시아 군용기" : "러시아 항공기", flag: "🇷🇺", country: "러시아" };
  if (hex >= 0x840000 && hex <= 0x87FFFF) return { airlineName: isMil ? "일본 군용기" : "일본 항공기", flag: "🇯🇵", country: "일본" };
  if (hex >= 0x780000 && hex <= 0x7BFFFF) return { airlineName: isMil ? "중국 군용기" : "중국 항공기", flag: "🇨🇳", country: "중국" };
  if (hex >= 0x400000 && hex <= 0x43FFFF) return { airlineName: isMil ? "영국 군용기" : "영국 항공기", flag: "🇬🇧", country: "영국" };
  if (hex >= 0x3C0000 && hex <= 0x3FFFFF) return { airlineName: isMil ? "독일 군용기" : "독일 항공기", flag: "🇩🇪", country: "독일" };
  if (hex >= 0x380000 && hex <= 0x3BFFFF) return { airlineName: isMil ? "프랑스 군용기" : "프랑스 항공기", flag: "🇫🇷", country: "프랑스" };
  if (hex >= 0x7C0000 && hex <= 0x7FFFFF) return { airlineName: isMil ? "호주 군용기" : "호주 항공기", flag: "🇦🇺", country: "호주" };
  if (hex >= 0xC00000 && hex <= 0xC3FFFF) return { airlineName: isMil ? "캐나다 군용기" : "캐나다 항공기", flag: "🇨🇦", country: "캐나다" };
  if (hex >= 0xE40000 && hex <= 0xE7FFFF) return { airlineName: isMil ? "브라질 군용기" : "브라질 항공기", flag: "🇧🇷", country: "브라질" };
  return { airlineName: isMil ? "해외 군용기" : "국제 민항기", flag: "🌐", country: "국제" };
}

function detectAircraftCategory(a, forcedMil = false) {
  const dbMil = Boolean((a.dbFlags || 0) & 1);
  const t = String(a.t || "").toUpperCase();
  const cs = String(a.flight || "").trim().toUpperCase();
  const isMil = forcedMil || dbMil || MIL_TYPES.has(t) || /^(RCH|FORTE|NAVY|ARMY|AF[0-9]|CNV|SPAR|SAM|REACH|KING|SURF|ROPER|NATO|RRR|GAF|BAF|MMF|RFF|GRZLY|PAT)/.test(cs);
  const nat = detectNationality(a, cs, isMil);
  return {
    category: isMil ? "military" : "civil",
    categoryLabel: isMil ? "군용기" : "민항기",
    ...nat
  };
}

function guessRegionFromCoords(lon, lat) {
  if (lon >= 105 && lat >= 22) return "동북아";
  if (lon >= 95 && lat < 22) return "동남아·필리핀";
  if (lon >= 28 && lon < 105 && lat >= 41) return "러시아·유라시아";
  if (lon >= 30 && lon < 95 && lat < 41) return "중동";
  if (lon >= -25 && lon < 30 && lat >= 34) return "유럽";
  return "미주";
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function fetchJson(url, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const r = await fetch(url, { signal: controller.signal, headers: { "User-Agent": "GlobalIntelV6/1.0" } });
    if (!r.ok) return null;
    return await r.json();
  } catch { return null; } finally { clearTimeout(timer); }
}

function formatEta(minutesRemaining) {
  if (!Number.isFinite(minutesRemaining) || minutesRemaining < 0 || minutesRemaining > 1800) return null;
  const etaDate = new Date(Date.now() + minutesRemaining * 60000);
  const fmt = (tz) => new Intl.DateTimeFormat("ko-KR", { timeZone: tz, month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).format(etaDate);
  const hrs = Math.floor(minutesRemaining / 60);
  const mins = Math.round(minutesRemaining % 60);
  return {
    remainingMinutes: Math.round(minutesRemaining),
    remainingLabel: hrs > 0 ? `${hrs}시간 ${mins}분` : `${mins}분`,
    etaUtc: etaDate.toISOString(),
    etaKst: fmt("Asia/Seoul"),
    etaPht: fmt("Asia/Manila"),
    etaMsk: fmt("Europe/Moscow")
  };
}

const IATA_TO_ICAO = {
  KE: "KAL", OZ: "AAR", LJ: "JNA", "7C": "JJA", TW: "TWB", BX: "ABL", ZE: "ESR", RS: "ASV", YP: "APZ",
  PR: "PAL", "5J": "CEB", Z2: "APG", DG: "SRQ", "2P": "GAP",
  NH: "ANA", JL: "JAL", MM: "APJ", ZG: "TZP", BC: "SKY",
  SQ: "SIA", TR: "TGW", CX: "CPA", HX: "CRK", UO: "HKE", BR: "EVA", CI: "CAL", JX: "SJX",
  VN: "HVN", VJ: "VJC", TG: "THA", MH: "MAS", AK: "AXM", D7: "XAX", GA: "GIA", ID: "BTK",
  CA: "CCA", MU: "CES", CZ: "CSN", HU: "CHH", MF: "CXA", ZH: "CSZ", FM: "CSH",
  QR: "QTR", EK: "UAE", EY: "ETD", TK: "THY", SV: "SVA", FZ: "FDB", WY: "OMA",
  LH: "DLH", AF: "AFR", KL: "KLM", BA: "BAW", LX: "SWR", AY: "FIN", IB: "IBE", AZ: "ITY", LO: "LOT", SK: "SAS", OS: "AUA", TP: "TAP", FR: "RYR", U2: "EZY",
  UA: "UAL", DL: "DAL", AA: "AAL", AC: "ACA", WN: "SWA", B6: "JBU", AS: "ASA", HA: "HAL",
  QF: "QFA", NZ: "ANZ", VA: "VOZ", JQ: "JST",
  LA: "LAN", AM: "AMX", AV: "AVA", CM: "CMP",
  SU: "AFL", S7: "SBI", U6: "SVR", DP: "PBD", UT: "UTA", FV: "SDM",
  AI: "AIC", "6E": "IGO", ET: "ETH", SA: "SAA", MS: "MSR"
};

function normalizeToIcaoCallsign(raw) {
  const clean = String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!clean) return { cs: "", iataInput: "" };
  const m2 = clean.match(/^([A-Z0-9]{2})(\d{1,4}[A-Z]?)$/);
  if (m2 && IATA_TO_ICAO[m2[1]]) {
    const num = m2[2].replace(/^0+/, "") || m2[2];
    return { cs: IATA_TO_ICAO[m2[1]] + num, iataInput: clean };
  }
  return { cs: clean, iataInput: clean };
}


const KNOWN_SCHEDULES = {
  PR463: { depTime: "20:40", depTz: "KST", depOffset: 9, depTerminal: "김해 국제선", arrTime: "23:45", arrTz: "PHT", arrOffset: 8, arrTerminal: "NAIA 제1터미널", arrDayOffset: 0, durationText: "4시간 5분" },
  KE621: { depTime: "07:50", depTz: "KST", depOffset: 9, depTerminal: "인천 제2터미널", arrTime: "11:05", arrTz: "PHT", arrOffset: 8, arrTerminal: "NAIA 제1터미널", arrDayOffset: 0, durationText: "4시간 15분" },
  KE623: { depTime: "18:55", depTz: "KST", depOffset: 9, depTerminal: "인천 제2터미널", arrTime: "22:10", arrTz: "PHT", arrOffset: 8, arrTerminal: "NAIA 제1터미널", arrDayOffset: 0, durationText: "4시간 15분" },
  KE622: { depTime: "12:50", depTz: "PHT", depOffset: 8, depTerminal: "NAIA 제1터미널", arrTime: "17:45", arrTz: "KST", arrOffset: 9, arrTerminal: "인천 제2터미널", arrDayOffset: 0, durationText: "3시간 55분" },
  OZ703: { depTime: "19:20", depTz: "KST", depOffset: 9, depTerminal: "인천 제2터미널", arrTime: "22:30", arrTz: "PHT", arrOffset: 8, arrTerminal: "NAIA 제1터미널", arrDayOffset: 0, durationText: "4시간 10분" },
  PR468: { depTime: "14:10", depTz: "PHT", depOffset: 8, depTerminal: "NAIA 제1터미널", arrTime: "19:10", arrTz: "KST", arrOffset: 9, arrTerminal: "인천 제1터미널", arrDayOffset: 0, durationText: "4시간 0분" },
  PR469: { depTime: "18:35", depTz: "KST", depOffset: 9, depTerminal: "인천 제1터미널", arrTime: "21:45", arrTz: "PHT", arrOffset: 8, arrTerminal: "NAIA 제1터미널", arrDayOffset: 0, durationText: "4시간 10분" },
  BX711: { depTime: "21:10", depTz: "KST", depOffset: 9, depTerminal: "김해 국제선", arrTime: "00:35", arrTz: "PHT", arrOffset: 8, arrTerminal: "막탄 세부 T2", arrDayOffset: 1, durationText: "4시간 25분" }
};

async function lookupSingleFlight(rawCallsign, rawDate) {
  const norm = normalizeToIcaoCallsign(rawCallsign);
  const cs = norm.cs;
  if (!cs) return { error: "Invalid callsign" };
  const mPad = cs.match(/^([A-Z]{3})(\d{1,3})$/);
  const csPad = mPad ? `${mPad[1]}${mPad[2].padStart(4, "0")}` : null;
  const [liveData, livePadData, routeData] = await Promise.all([
    fetchJson(`https://api.adsb.lol/v2/callsign/${encodeURIComponent(cs)}`, 5000),
    csPad ? fetchJson(`https://api.adsb.lol/v2/callsign/${encodeURIComponent(csPad)}`, 4500) : Promise.resolve(null),
    fetchJson(`https://api.adsbdb.com/v0/callsign/${encodeURIComponent(cs)}`, 5000)
  ]);
  const acList = [
    ...(Array.isArray(liveData?.ac) ? liveData.ac : []),
    ...(Array.isArray(livePadData?.ac) ? livePadData.ac : [])
  ];
  const ac = acList.find((a) => typeof a.lat === "number" && typeof a.lon === "number") || acList[0] || null;
  const fr = routeData?.response?.flightroute || null;
  const meta = detectAircraftCategory(ac || { flight: cs }, false);

  let distanceKm = null, distanceNm = null, eta = null;
  if (ac && typeof ac.lat === "number" && typeof ac.lon === "number" && fr?.destination) {
    const dLat = Number(fr.destination.latitude);
    const dLon = Number(fr.destination.longitude);
    if (Number.isFinite(dLat) && Number.isFinite(dLon)) {
      distanceKm = Math.round(haversineKm(ac.lat, ac.lon, dLat, dLon));
      distanceNm = Math.round(distanceKm / 1.852);
      const speedKt = Number(ac.gs) > 120 ? Number(ac.gs) : 440;
      eta = formatEta((distanceKm / (speedKt * 1.852)) * 60 + 12);
    }
  }
  return {
    callsign: cs,
    iataCode: fr?.callsign_iata || cs,
    airline: fr?.airline?.name || meta.airlineName,
    flag: meta.flag,
    country: meta.country,
    category: meta.category,
    aircraftType: ac?.t || null,
    registration: ac?.r || null,
    inAir: Boolean(ac && typeof ac.lat === "number"),
    live: ac ? { coords: [ac.lon, ac.lat], altFt: typeof ac.alt_baro === "number" ? ac.alt_baro : 0, speedKt: typeof ac.gs === "number" ? Math.round(ac.gs) : 0, speedKmh: typeof ac.gs === "number" ? Math.round(ac.gs * 1.852) : 0, track: typeof ac.track === "number" ? Math.round(ac.track) : 0 } : null,
    origin: fr?.origin ? { iata: fr.origin.iata_code, icao: fr.origin.icao_code, name: fr.origin.name, city: fr.origin.municipality, country: fr.origin.country_name, coords: [Number(fr.origin.longitude), Number(fr.origin.latitude)] } : null,
    destination: fr?.destination ? { iata: fr.destination.iata_code, icao: fr.destination.icao_code, name: fr.destination.name, city: fr.destination.municipality, country: fr.destination.country_name, coords: [Number(fr.destination.longitude), Number(fr.destination.latitude)] } : null,
    distanceKm, distanceNm, eta,
    requestedDate: /^\d{4}-\d{2}-\d{2}$/.test(String(rawDate || "")) ? String(rawDate) : new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10),
    schedule: KNOWN_SCHEDULES[(fr?.callsign_iata || norm.iataInput || cs).toUpperCase()] || null,
    scheduleStatus: ac ? "IN_AIR" : "SCHEDULED_OR_GROUND",
    externalLinks: (() => {
      const iataFull = (fr?.callsign_iata || norm.iataInput || cs).toUpperCase();
      const dStr = /^\d{4}-\d{2}-\d{2}$/.test(String(rawDate || "")) ? String(rawDate) : new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
      const [yy, mm, dd] = dStr.split("-").map((x) => Number(x));
      const mIata = iataFull.match(/^([A-Z0-9]{2})(\d{1,4})/);
      const flightstatsUrl = mIata
        ? `https://www.flightstats.com/v2/flight-tracker/${encodeURIComponent(mIata[1])}/${encodeURIComponent(mIata[2])}?year=${yy}&month=${mm}&date=${dd}`
        : `https://www.flightstats.com/v2/flight-tracker/search?query=${encodeURIComponent(iataFull)}`;
      return {
        flightradar24: `https://www.flightradar24.com/data/flights/${encodeURIComponent(iataFull.toLowerCase())}`,
        flightradar24Live: `https://www.flightradar24.com/${encodeURIComponent(iataFull)}`,
        flightstatsDate: flightstatsUrl,
        flightaware: `https://www.flightaware.com/live/flight/${encodeURIComponent(cs)}`,
        googleStatus: `https://www.google.com/search?q=${encodeURIComponent(`${iataFull} ${dStr} flight status`)}`
      };
    })(),
    updatedAt: new Date().toISOString()
  };
}

export default async function handler(req, res) {
  if (!checkAccess(req, res)) return;
  const queryCallsign = (req.query?.callsign || req.query?.flight || "").toString().trim();
  if (queryCallsign) {
    const detail = await lookupSingleFlight(queryCallsign, String(req.query?.date || ''));
    res.setHeader("Cache-Control", "s-maxage=30, stale-while-revalidate=60");
    return res.status(200).json(detail);
  }

  const [milData, ...results] = await Promise.allSettled([
    fetchJson("https://api.adsb.lol/v2/mil", 4500),
    ...GLOBAL_HUBS.map(async (hub) => {
      const data = await fetchJson(`https://api.adsb.lol/v2/lat/${hub.lat}/lon/${hub.lon}/dist/${hub.dist}`, 4500);
      const list = Array.isArray(data?.ac) ? data.ac : [];
      return list
        .filter((a) => typeof a.lat === "number" && typeof a.lon === "number" && (a.flight || "").trim().length >= 3 && !String(a.flight).includes("@"))
        .filter((_, idx, arr) => idx % Math.max(1, Math.floor(arr.length / hub.limit)) === 0)
        .slice(0, hub.limit)
        .map((a) => ({
          hex: a.hex || "",
          callsign: String(a.flight || "").trim(),
          coords: [a.lon, a.lat],
          altFt: typeof a.alt_baro === "number" ? a.alt_baro : 0,
          speedKt: typeof a.gs === "number" ? Math.round(a.gs) : 0,
          track: typeof a.track === "number" ? Math.round(a.track) : 0,
          aircraftType: a.t || "",
          reg: a.r || "",
          ...detectAircraftCategory(a, false),
          hub: hub.name,
          region: hub.region
        }));
    })
  ]);

  const seen = new Set();
  const aircraft = [];
  for (const r of results) {
    if (r.status === "fulfilled") {
      for (const plane of r.value) {
        if (seen.has(plane.callsign)) continue;
        seen.add(plane.callsign);
        aircraft.push(plane);
      }
    }
  }
  if (milData.status === "fulfilled" && Array.isArray(milData.value?.ac)) {
    const validMil = milData.value.ac.filter((a) => typeof a.lat === "number" && typeof a.lon === "number" && (a.flight || a.r || "").trim().length >= 3);
    const step = Math.max(1, Math.floor(validMil.length / 55));
    for (let i = 0; i < validMil.length && aircraft.filter((x) => x.category === "military").length < 55; i += step) {
      const a = validMil[i];
      const cs = String(a.flight || a.r || "").trim();
      if (!cs || seen.has(cs)) continue;
      seen.add(cs);
      aircraft.push({
        hex: a.hex || "",
        callsign: cs,
        coords: [a.lon, a.lat],
        altFt: typeof a.alt_baro === "number" ? a.alt_baro : 0,
        speedKt: typeof a.gs === "number" ? Math.round(a.gs) : 0,
        track: typeof a.track === "number" ? Math.round(a.track) : 0,
        aircraftType: a.t || "MIL",
        reg: a.r || "",
        ...detectAircraftCategory(a, true),
        hub: "글로벌 군용 레이더",
        region: guessRegionFromCoords(a.lon, a.lat)
      });
    }
  }

  const militaryCount = aircraft.filter((a) => a.category === "military").length;
  res.setHeader("Cache-Control", "s-maxage=45, stale-while-revalidate=90");
  res.status(200).json({
    source: "adsb.lol-v6-20hubs-live",
    updatedAt: new Date().toISOString(),
    hubsCovered: GLOBAL_HUBS.length,
    count: aircraft.length,
    civilCount: aircraft.length - militaryCount,
    militaryCount,
    aircraft
  });
}
