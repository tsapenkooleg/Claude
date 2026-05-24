const CURRENCIES = {
  USD: "Доллар США",
  EUR: "Евро",
  RUB: "Российский рубль",
  GBP: "Фунт стерлингов",
  JPY: "Японская иена",
  CNY: "Китайский юань",
  CHF: "Швейцарский франк",
  CAD: "Канадский доллар",
  AUD: "Австралийский доллар",
  KZT: "Казахстанский тенге",
  UAH: "Украинская гривна",
  BYN: "Белорусский рубль",
  TRY: "Турецкая лира",
  INR: "Индийская рупия",
  BRL: "Бразильский реал",
  KRW: "Южнокорейская вона",
  SEK: "Шведская крона",
  NOK: "Норвежская крона",
  PLN: "Польский злотый",
  CZK: "Чешская крона",
  HUF: "Венгерский форинт",
  MXN: "Мексиканское песо",
  SGD: "Сингапурский доллар",
  HKD: "Гонконгский доллар",
  AED: "Дирхам ОАЭ",
  GEL: "Грузинский лари",
  AMD: "Армянский драм",
  AZN: "Азербайджанский манат",
  ILS: "Израильский шекель",
  THB: "Тайский бат",
};

const API_BASE = "https://open.er-api.com/v6/latest/";
const ratesCache = new Map();

const $amount = document.getElementById("amount");
const $from = document.getElementById("from");
const $to = document.getElementById("to");
const $convert = document.getElementById("convert");
const $swap = document.getElementById("swap");
const $result = document.getElementById("result");
const $rate = document.getElementById("rate");
const $status = document.getElementById("status");

function populateSelects() {
  const codes = Object.keys(CURRENCIES);
  for (const code of codes) {
    const label = `${code} — ${CURRENCIES[code]}`;
    $from.appendChild(new Option(label, code));
    $to.appendChild(new Option(label, code));
  }
  $from.value = "USD";
  $to.value = "RUB";
}

function setStatus(msg, kind = "") {
  $status.textContent = msg;
  $status.className = "status" + (kind ? " " + kind : "");
}

function formatMoney(value, currency) {
  try {
    return new Intl.NumberFormat("ru-RU", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currency}`;
  }
}

async function fetchRates(base) {
  if (ratesCache.has(base)) return ratesCache.get(base);
  const res = await fetch(API_BASE + encodeURIComponent(base));
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (data.result !== "success" || !data.rates) {
    throw new Error("Не удалось получить курсы валют");
  }
  ratesCache.set(base, data);
  return data;
}

async function convert() {
  const amount = parseFloat($amount.value);
  const from = $from.value;
  const to = $to.value;

  if (!isFinite(amount) || amount < 0) {
    setStatus("Введите корректную сумму", "error");
    $result.textContent = "";
    $rate.textContent = "";
    return;
  }

  $convert.disabled = true;
  setStatus("Загрузка курсов…");

  try {
    const data = await fetchRates(from);
    const rate = data.rates[to];
    if (rate == null) throw new Error(`Курс ${from} → ${to} недоступен`);

    const value = amount * rate;
    $result.textContent = `${formatMoney(amount, from)} = ${formatMoney(value, to)}`;
    $rate.textContent = `1 ${from} = ${rate.toFixed(4)} ${to}`;
    const updated = data.time_last_update_utc || "";
    setStatus(updated ? `Обновлено: ${updated}` : "Готово", "ok");
  } catch (err) {
    $result.textContent = "";
    $rate.textContent = "";
    setStatus("Ошибка: " + err.message, "error");
  } finally {
    $convert.disabled = false;
  }
}

function swap() {
  const tmp = $from.value;
  $from.value = $to.value;
  $to.value = tmp;
  if ($result.textContent) convert();
}

populateSelects();
$convert.addEventListener("click", convert);
$swap.addEventListener("click", swap);
$amount.addEventListener("keydown", (e) => {
  if (e.key === "Enter") convert();
});
$from.addEventListener("change", () => { if ($result.textContent) convert(); });
$to.addEventListener("change", () => { if ($result.textContent) convert(); });

convert();
