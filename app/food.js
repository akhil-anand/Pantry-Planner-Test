export const categories = ["Produce", "Dairy & eggs", "Grains", "Protein", "Other"]
export const units = ["pcs", "g", "kg", "ml", "L"]

export function dateKey(date = new Date(), offset = 0) {
  const d = new Date(date)
  d.setDate(d.getDate() + offset)
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-")
}
export const daysLeft = (item, today) => (Date.parse(item.date)-Date.parse(today))/86400000
export const status = days => days < 0 ? "Expired" : days <= 3 ? "Expiring soon" : "Fresh"

export function initialData() {
  const now = new Date()
  const items = [
    ["Strawberries",250,"g",0,1],["Milk",1,"L",1,2],
    ["Avocado",2,"pcs",0,3],["Eggs",6,"pcs",1,9],
    ["Bread",4,"pcs",2,5],["Spinach",100,"g",0,6],
    ["Yogurt",150,"g",1,-1],["Rice",1,"kg",2,90]
  ].map(([name,qty,unit,c,offset],id)=>({id,name,qty,unit,category:categories[c],date:dateKey(now,offset)}))
  return {items,selected:[],checked:[]}
}

export const recipes = [
  ["Berry smoothie","🥤",[["Strawberries",300,"g"],["Milk",250,"ml"],["Banana",1,"pcs"]]],
  ["Avocado toast","🥑",[["Bread",2,"pcs"],["Avocado",1,"pcs"],["Eggs",2,"pcs"],["Lemon",1,"pcs"]]],
  ["Spinach omelette","🍳",[["Eggs",4,"pcs"],["Spinach",120,"g"],["Milk",60,"ml"],["Cheese",50,"g"]]],
  ["Yogurt bowl","🥣",[["Yogurt",300,"g"],["Strawberries",150,"g"],["Banana",1,"pcs"],["Granola",80,"g"]]],
  ["Garden rice bowl","🥗",[["Rice",150,"g"],["Avocado",1,"pcs"],["Spinach",80,"g"],["Tomatoes",2,"pcs"]]],
  ["French toast","🍞",[["Bread",4,"pcs"],["Milk",200,"ml"],["Eggs",2,"pcs"],["Strawberries",120,"g"]]]
]

export function symbol(name, category) {
  const icons = {strawber:"🍓",milk:"🥛",avocado:"🥑",egg:"🥚",bread:"🍞",spinach:"🥬",yogurt:"🥣",rice:"🍚",banana:"🍌",lemon:"🍋",cheese:"🧀",tomato:"🍅",apple:"🍎",carrot:"🥕"}
  const match = Object.keys(icons).find(k=>name.toLowerCase().includes(k))
  return icons[match] || ["🥦","🥛","🌾","🍗","🥫"][categories.indexOf(category)] || "🥣"
}

export function shoppingList(data,today) {
  const needs = new Map()
  for (const [title,,ingredients] of recipes) {
    if (!data.selected.includes(title)) continue
    for (const [name,qty,unit] of ingredients) {
      const entry = needs.get(name) || {name,unit,qty:0}
      entry.qty += qty
      needs.set(name,entry)
    }
  }
  for (const item of data.items) {
    if (item.date < today) continue
    const unit = ({kg:"g",L:"ml"})[item.unit] || item.unit
    const entry = [...needs.values()].find(row=>row.name.toLowerCase()===item.name.trim().toLowerCase() && row.unit===unit)
    if (entry) entry.qty -= item.qty * (unit===item.unit ? 1 : 1000)
  }
  return [...needs.values()].map(row=>({...row,qty:+row.qty.toFixed(3)})).filter(row=>row.qty>0)
}
