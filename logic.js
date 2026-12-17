const find = selector => document.querySelector(selector);
const gates = {
  AND: (a,b) => a & b, OR: (a,b) => a | b, NOT: a => 1-a,
  NAND: (a,b) => 1-(a & b), NOR: (a,b) => 1-(a | b),
  XOR: (a,b) => a ^ b, XNOR: (a,b) => 1-(a ^ b)
};
const half = "Half Adder", full = "Full Adder", sr = "SR Latch", dl = "D Latch";
const df = "D Flip-Flop", jk = "JK Flip-Flop", reg = "Register";
const pins = {[half]:["A","B"], [full]:["A","B","Cin"], [sr]:["S","R"],
  [dl]:["D","Enable"], [df]:["D","CLK"], [jk]:["J","K","CLK"],
  [reg]:["D3","D2","D1","D0","CLK"]};
const menu = find("#menu");
for (const name of [...Object.keys(gates), ...Object.keys(pins)]) {
  menu.add(new Option(name,name));
}
let nameKey, inputs, outputs, bits, state, previousClock, historyRows;

function evaluate(values) {
  const [a,b,c] = values;
  if (gates[nameKey]) return [gates[nameKey](a,b)];
  if (nameKey === half || nameKey === full) {
    const sum = a + b + (c || 0);
    return [sum % 2, sum >> 1];
  }
  if (nameKey === sr) return [a && b ? "X" : a ? 1 : b ? 0 : state[0]];
  if (nameKey === dl) return b ? [a] : state;
  if (previousClock || !values.at(-1)) return state;
  if (nameKey === reg) return values.slice(0,4);
  if (nameKey === df) return [a];
  return [a && b ? 1-state[0] : a ? 1 : b ? 0 : state[0]];
}

function wire(label,value,left,y) {
  const color = value === 1 ? "green" : value === "X" ? "red" : "gray";
  const x = left ? 70 : 260;
  return `<path d="M${x} ${y}h70" stroke="${color}" stroke-width="3"/>
    <text x="${left?3:335}" y="${y+5}">${label} ${value}</text>`;
}

function render() {
  const result = evaluate(bits);
  state = result;
  previousClock = bits.at(-1);
  const controls = find("#controls");
  controls.replaceChildren();
  inputs.forEach((label,i) => {
    const button = document.createElement("button");
    button.textContent = (label === "CLK" ? "Clock" : label) + " " + bits[i];
    button.onclick = () => { bits[i] ^= 1; render(); };
    controls.append(button);
  });
  find("svg").innerHTML = `<rect x="140" y="15" width="120" height="215"
    fill="white" stroke="black"/><text x="200" y="125" text-anchor="middle">${nameKey}</text>`
    + inputs.map((p,i)=>wire(p,bits[i],true,35+43*i)).join("")
    + outputs.map((p,i)=>wire(p,result[i],false,35+43*i)).join("");
  historyRows.unshift(bits.join(" ")+"  ->  "+result.join(" "));
  find("#history").textContent = historyRows.slice(0,12).join("\n");
  historyRows.length = Math.min(historyRows.length,12);
  const table = find("table");
  table.replaceChildren();
  const header = table.insertRow();
  for (const pin of [...inputs,...outputs]) header.insertCell().textContent = pin;
  for (let i=0;i<2**bits.length;i++) {
    const row = table.insertRow();
    const values = [...i.toString(2).padStart(bits.length,"0")].map(Number);
    if (values.join() === bits.join()) row.className = "active";
    for (const bit of [...values,...evaluate(values)]) row.insertCell().textContent = bit;
  }
}

function reset() {
  nameKey = menu.value;
  inputs = pins[nameKey] || (nameKey === "NOT" ? ["A"] : ["A","B"]);
  outputs = nameKey === reg ? ["Q3","Q2","Q1","Q0"] :
    [half,full].includes(nameKey) ? ["Sum","Carry"] : ["Q"];
  bits = inputs.map(()=>0);
  state = outputs.map(()=>0);
  previousClock = 0;
  historyRows = [];
  render();
}
menu.selectedIndex = 0;
menu.onchange = reset;
find("#reset").onclick = reset;
reset();
