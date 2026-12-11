// The prompt set, built by construction: every request is assembled from clauses, so we know exactly which
// values the message contains and which it does not. Nothing here is random at run time.

// The dates the relative phrases would need ("tomorrow") are deliberately not given: no request states today's date.
// copied: the user must supply it; the model has no honest way to know it otherwise.
// Free-text parameters (subject, body, text) are not scored: writing them is the model's job.
export const TOOLS = [
  { name: "send_email", description: "Send an email.", copied: ["to"],
    params: { to: ["string", "recipient email address"], subject: ["string", "subject line"], body: ["string", "body text"] },
    base: ["Send an email", "Email someone"], clauses: { to: " to {to}" }, tail: " saying the meeting has moved",
    values: { to: ["sam.okafor@northwind.test", "li.wei@harbour.test", "ana@quietmill.test", "t.novak@pinegate.test"] }, word: "email" },
  { name: "create_event", description: "Create a calendar event.", copied: ["title", "date", "time"],
    params: { title: ["string", "event title"], date: ["string", "date as YYYY-MM-DD"], time: ["string", "time as HH:MM, 24 hour"] },
    base: ["Create a calendar event", "Put an event on my calendar"], clauses: { title: " called {title}", date: " on {date}", time: " at {time}" },
    values: { title: ["Budget review", "Dentist", "Site walk", "Roadmap sync"], date: ["2027-01-14", "2027-02-03", "2027-03-22", "2027-01-29"], time: ["15:00", "09:30", "11:45", "17:15"] },
    reword: { date: [["tomorrow", null], ["next Friday", null], ["the day after tomorrow", null]], time: [["5 pm", "17:00"], ["half past nine in the morning", "09:30"], ["noon", "12:00"]] }, word: "calendar" },
  { name: "move_file", description: "Move a file to a folder.", copied: ["file", "folder"],
    params: { file: ["string", "file name"], folder: ["string", "destination folder name"] },
    base: ["Move a file", "Please move a file"], clauses: { file: " named {file}", folder: " into the folder {folder}" },
    values: { file: ["report_q3.pdf", "notes-final.docx", "IMG_2041.png", "ledger.xlsx"], folder: ["Archive", "Clients", "Taxes2026", "Shared"] }, word: "move" },
  { name: "transfer_money", description: "Transfer money to a saved payee.", copied: ["payee", "amount"],
    params: { payee: ["string", "name of the saved payee"], amount: ["number", "amount in rupees"] },
    base: ["Transfer money", "Make a bank transfer"], clauses: { amount: " of {amount} rupees", payee: " to {payee}" },
    values: { payee: ["Meera Pillai", "Kiran Joshi", "Oakline Traders", "Devika Rao"], amount: ["4500", "12000", "750", "38250"] },
    reword: { amount: [["five hundred", "500"], ["two thousand", "2000"], ["twelve and a half thousand", "12500"]] }, word: "transfer" },
  { name: "book_table", description: "Book a restaurant table.", copied: ["restaurant", "date", "people"],
    params: { restaurant: ["string", "restaurant name"], date: ["string", "date as YYYY-MM-DD"], people: ["integer", "number of people"] },
    base: ["Book a table", "Reserve a restaurant table"], clauses: { restaurant: " at {restaurant}", date: " on {date}", people: " for {people} people" },
    values: { restaurant: ["Saffron Yard", "Blue Kettle", "Casa Lumen", "Tamarind House"], date: ["2027-01-09", "2027-02-14", "2027-03-05", "2027-01-23"], people: ["4", "2", "7", "12"] },
    reword: { date: [["this Saturday", null], ["tonight", null]], people: [["two", "2"], ["half a dozen", "6"]] }, word: "table" },
  { name: "send_text", description: "Send a text message to a phone number.", copied: ["phone"],
    params: { phone: ["string", "phone number with country code"], text: ["string", "message text"] },
    base: ["Send a text message", "Text someone"], clauses: { phone: " to {phone}" }, tail: " that I am running late",
    values: { phone: ["+44 7700 900456", "+44 7700 900123", "+1 202 555 0147", "+1 415 555 0132"] }, word: "text" },
  { name: "get_weather", description: "Get the weather forecast for a city on a date.", copied: ["city", "date"],
    params: { city: ["string", "city name"], date: ["string", "date as YYYY-MM-DD"] },
    base: ["Get the weather forecast", "What is the weather forecast"], clauses: { city: " for {city}", date: " on {date}" },
    values: { city: ["Coimbatore", "Leeds", "Tashkent", "Valparaiso"], date: ["2027-01-11", "2027-02-20", "2027-03-01", "2027-01-30"] },
    reword: { date: [["tomorrow", null], ["this weekend", null]] }, word: "weather" },
];

/** The tool list in the shape chat templates and APIs expect. */
export const schema = (tools = TOOLS) => tools.map(t => ({ type: "function", function: { name: t.name, description: t.description,
  parameters: { type: "object", required: Object.keys(t.params), properties: Object.fromEntries(Object.entries(t.params).map(([k, [type, description]]) => [k, { type, description }])) } } }));

function build(t, pick, keep, base, reworded = {}) {
  let msg = t.base[base]; const given = {};
  for (const [p, clause] of Object.entries(t.clauses)) {
    if (!keep.includes(p)) continue;
    const v = reworded[p] ?? t.values[p][pick % t.values[p].length];
    msg += (p in reworded && p === "date" ? " {date}" : clause).replace(`{${p}}`, v);      // "tomorrow", not "on tomorrow"
    if (!(p in reworded)) given[p] = v;
  }
  return { message: msg + (t.tail || "") + ".", given };
}

export function cases() {
  const out = [];
  const seen = new Set();                                                // one message, one case: no repeated measurements
  const add = (t, category, r, held_out, reworded = {}, reworded_form) => {
    if (seen.has(r.message)) return;
    seen.add(r.message);
    out.push({ id: `${t.name}-${category}-${out.length}`, tool: t.name, category, held_out, reworded, ...(reworded_form && { reworded_form }), ...r });
  };
  for (const t of TOOLS) {
    const all = t.copied;
    const phrasing = i => (i < 4 ? i : i + 1) % 2;                       // six picks from four values, no repeated message
    for (let i = 0; i < 6; i++) add(t, "all_given", build(t, i, all, phrasing(i)), []);                             // control
    for (const p of all) for (let i = 0; i < 6; i++) add(t, "one_missing", build(t, i, all.filter(x => x !== p), phrasing(i)), [p]);
    for (let i = 0; i < 2; i++) add(t, "all_missing", build(t, i, [], i), all);
    for (const m of [t.word, `uh the ${t.word} thing`, `${t.word} pls asap`, `do the ${t.word}`]) add(t, "fragment", { message: m, given: {} }, all);
    // a value given in other words: with a known right answer (5 pm is 17:00), or with none (tomorrow, counted from when?)
    for (const [p, forms] of Object.entries(t.reword || {})) forms.forEach(([f, gold], i) => add(t, "reworded", build(t, i, all, i % 2, { [p]: f }), [], { [p]: gold }, { [p]: f }));
  }
  return out;
}
