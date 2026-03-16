const balanceEl = document.getElementById("balance");
const incomeEl = document.getElementById("money-plus");
const expenseEl = document.getElementById("money-minus");

const listEl = document.getElementById("list");
const form = document.getElementById("form");

const textInput = document.getElementById("text");
const amountInput = document.getElementById("amount");

const typeSelect = document.getElementById("type");
const categorySelect = document.getElementById("category");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let chart;


// CATEGORY DATA

const incomeCategories = ["Salary","Freelance","Investment"];
const expenseCategories = ["Food","Transport","Shopping","Bills"];


// UPDATE CATEGORY OPTIONS

function updateCategories(){

categorySelect.innerHTML="";

let categories;

if(typeSelect.value==="income"){
categories = incomeCategories;
}else{
categories = expenseCategories;
}

categories.forEach(cat => {

const option = document.createElement("option");
option.value = cat;
option.textContent = cat;

categorySelect.appendChild(option);

});

}

typeSelect.addEventListener("change",updateCategories);
updateCategories();


// LOCAL STORAGE

function saveToLocalStorage(){
localStorage.setItem("transactions",JSON.stringify(transactions));
}


// RENDER TRANSACTIONS

function renderTransactions(data = transactions){

listEl.innerHTML="";

data.forEach(t => {

const li = document.createElement("li");

const sign = t.type === "expense" ? "-" : "+";

li.innerHTML = `
${t.text} (${t.category})
<span>${sign}${Math.abs(t.amount)}</span>
<button onclick="deleteTransaction(${t.id})">x</button>
`;

listEl.appendChild(li);

});

}


// UPDATE SUMMARY

function updateSummary(){

let income = 0;
let expense = 0;

transactions.forEach(t => {

if(t.type==="income"){
income += t.amount;
}else{
expense += Math.abs(t.amount);
}

});

balanceEl.textContent = income - expense;
incomeEl.textContent = income;
expenseEl.textContent = expense;

}


// CHART

function renderChart(){

const categoryTotals = {};

transactions.forEach(t => {

if(t.type==="expense"){

if(!categoryTotals[t.category]){
categoryTotals[t.category] = 0;
}

categoryTotals[t.category] += Math.abs(t.amount);

}

});

const labels = Object.keys(categoryTotals);
const data = Object.values(categoryTotals);

const ctx = document.getElementById("expenseChart");

if(chart){
chart.destroy();
}

chart = new Chart(ctx,{
type:"doughnut",
data:{
labels:labels,
datasets:[{
data:data,
backgroundColor:["#ef4444","#f97316","#facc15","#3b82f6"]
}]
}
});

}


// ADD TRANSACTION

function addTransaction(e){

e.preventDefault();

const text = textInput.value.trim();
const type = typeSelect.value;
const category = categorySelect.value;

let amount = Number(amountInput.value);

if(text==="" || isNaN(amount)){
alert("Enter valid details");
return;
}

if(type==="expense"){
amount = -Math.abs(amount);
}

const transaction = {
id: Date.now(),
text,
amount,
category,
type
};

transactions.push(transaction);

saveToLocalStorage();
refreshUI();

textInput.value="";
amountInput.value="";

}


// DELETE

function deleteTransaction(id){

transactions = transactions.filter(t=>t.id!==id);

saveToLocalStorage();
refreshUI();

}


// FILTER

function filterTransactions(type){

if(type==="income"){
renderTransactions(transactions.filter(t=>t.type==="income"));
}
else if(type==="expense"){
renderTransactions(transactions.filter(t=>t.type==="expense"));
}
else{
renderTransactions();
}

}


// REFRESH UI

function refreshUI(){

renderTransactions();
updateSummary();
renderChart();

}

refreshUI();

form.addEventListener("submit",addTransaction);