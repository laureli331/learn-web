const fs = require("fs");
const path = "src/stores/store.js";
let content = fs.readFileSync(path, "utf8");
const lines = content.split("\n");

lines[44] = "    tags: [\u2018变量\u2019, \u2018函数\u2019, \u2018作用域\u2019],\r";
lines[90] = "    tags: [\u2018Flexbox\u2019, \u2018Grid\u2019, \u2018定位\u2019],\r";
lines[118] = "    tags: [\u2018组件\u2019, \u2018响应式\u2019, \u2018指令\u2019],\r";

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes("浣滅敤")) {
    lines[i] = lines[i].replace(/浣滅敤\u2020.*?\],/, "'作用域'],");
  }
}

content = lines.join("\n");
fs.writeFileSync(path, content, "utf8");
console.log("Fixed!");