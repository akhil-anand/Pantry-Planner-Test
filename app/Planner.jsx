"use client"

import { useState, useEffect } from "react"
import { Leaf, Refrigerator, CookingPot, ShoppingBasket, Plus, Search, Pencil, Trash2, Check, Clock3, ArrowRight } from "lucide-react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Alert } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import { Empty, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Choice, ExpiryPicker, IngredientInput } from "./fields"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import Groceries from "./Groceries"
import { categories, units, recipes, dateKey, daysLeft, status, initialData, shoppingList, symbol } from "./food"

const key = "pantry-planner-v1"
const tabs = ["My pantry","Recipes","Shopping list"]
const icons = [Refrigerator,CookingPot,ShoppingBasket]
const filters = ["All items","Expiring soon","Expired","Fresh"]
const format = new Intl.DateTimeFormat("en",{month:"short",day:"numeric",year:"numeric"})
const rowKey = row => [row.name,row.qty,row.unit].join(":")
const amount = row => row.qty+" "+row.unit

export default function Planner(){
  const [data,setData] = useState(null)
  const [today,setToday] = useState("")
  const [tab,go] = useState(0)
  const [query,search] = useState("")
  const [filter,setFilter] = useState("All items")
  const [category,setCategory] = useState("")
  const [draft,edit] = useState(null)
  const [temporary,setTemporary] = useState(false)

  useEffect(()=>{
    function load(){
      setToday(dateKey())
      try {
        const value = localStorage.getItem(key)
        const next = value ? JSON.parse(value) : initialData()
        if (![next.items,next.selected,next.checked].every(Array.isArray)) throw Error()
        setData(next)
        if (!value) localStorage.setItem(key,JSON.stringify(next))
      } catch {
        setTemporary(true)
        setData(prev=>prev || initialData())
      }
    }
    const timer = setTimeout(load,0)
    const clock = setInterval(()=>setToday(dateKey()),30000)
    function sync(e){ if(e.key===key) load() }
    window.addEventListener("storage",sync)
    return ()=>{clearTimeout(timer);clearInterval(clock);window.removeEventListener("storage",sync)}
  },[])

  if (!data) return <main className="wrap py-16" role="status"><span className="sr-only">Opening your pantry…</span><Skeleton className="h-52 bg-pink-100"/><Skeleton className="mt-6 h-64 bg-white"/></main>
  const {items,selected,checked} = data
  const list = shoppingList(data,today)
  const left = list.filter(row=>!checked.includes(rowKey(row))).length
  function save(changes){
    const next = {...data,...changes}
    const valid = new Set(shoppingList(next,today).map(rowKey))
    next.checked = next.checked.filter(k=>valid.has(k))
    setData(next)
    try {
      localStorage.setItem(key,JSON.stringify(next))
      setTemporary(false)
    } catch {setTemporary(true)}
  }
  const reset = ()=>{ search("");setCategory("");setFilter(filters[0]) }
  function add(){
    edit({name:"",category:category||categories[0],qty:1,unit:"pcs",date:dateKey(new Date(),7)})
  }
  function submit(event){
    event.preventDefault()
    const item = {...draft,name:draft.name.trim(),qty:Number(draft.qty)}
    if (!item.name || !item.date || !(item.qty>0)) return toast.error("Enter a name, positive quantity and expiry date.")
    const creating = item.id == null
    save({items:creating ? [...items,{...item,id:crypto.randomUUID?.() ?? String(Date.now())}] : items.map(i=>i.id===item.id?item:i)})
    edit(null)
    reset()
    toast.success(item.name + (creating?" added":" updated"))
  }
  function remove(){
    const item = draft
    save({items:items.filter(i=>i.id!==item.id)})
    edit(null)
    toast.success(item.name+" removed")
  }
  const field = name=>({value:draft[name],onChange:e=>edit({...draft,[name]:e.target.value})})
  const matches = name=>name.toLowerCase().includes(query.trim().toLowerCase())
  const within = items.filter(i=>(!category||category===i.category)&&matches(i.name))
  const byStatus = (i,f)=>f===filters[0] || status(daysLeft(i,today))===f
  const visible = within.filter(i=>byStatus(i,filter)).sort((a,b)=>a.date.localeCompare(b.date))
  const soon = items.filter(i=>byStatus(i,filters[1])).length
  const toggle = (values,x)=>values.includes(x)?values.filter(v=>v!==x):[...values,x]
  const dishes = recipes.filter(([title,,ingredients])=>matches(title)||ingredients.some(([name])=>matches(name)))
  function navigate(index){go(index);reset()}

  return <>
    <Toaster position="top-center" richColors/>
    <header className="border-b border-border bg-white">
      <div className="wrap flex flex-wrap items-center justify-between">
        <div className="flex items-center gap-2 py-4 text-xl font-black tracking-tight">
          <span className="rounded-2xl bg-primary p-2 text-white"><Leaf/></span>Pantry Planner
        </div>
        <nav className="flex gap-7 max-md:order-last max-md:w-full max-md:justify-between max-md:gap-1">
          {tabs.map((title,i)=>{
            const Icon = icons[i]
            return <Button variant="ghost" className="rounded-none px-0" key={title} onClick={()=>navigate(i)} aria-current={tab===i?"page":undefined}>
              <Icon size={18}/>{title}{i===2 && left>0 && <Badge>{left}</Badge>}
            </Button>
          })}
        </nav>
      </div>
    </header>
    <main className="wrap pb-16">
      {temporary && <Alert className="mt-4">Storage unavailable. Changes may be lost on refresh.</Alert>}
      <Card className="hero border-0">
        <div>
          <h1>{tabs[tab]}</h1>
          <p>{tab===0 ? (soon ? soon+" "+(soon===1?"item expires":"items expire")+" within 3 days." : "No items due in the next 3 days.") :
            tab===1 ? "Choose meals for two. We’ll combine the ingredients." :
            selected.length+" recipes selected · "+left+" left to buy"}</p>
          {tab===0 ? <Button onClick={add}><Plus/>Add item</Button> :
            <Button onClick={()=>navigate(tab===1?2:1)}>{tab===1?"View shopping list":"Choose recipes"}<ArrowRight/></Button>}
        </div>
        <Groceries/>
      </Card>
      {tab!==2 && <div className="flex flex-wrap gap-3">
        <div className="relative min-w-0 flex-1">
          <Search size={19} className="absolute left-4 top-3.5 text-[#748171]"/>
          <Input type="search" aria-label="Search" className="control pl-11" placeholder={tab?"Search recipes or ingredients":"Search your pantry"} value={query} onChange={e=>search(e.target.value)}/>
        </div>
        {tab===0 && <Choice label="Category" className="control category" value={category||"All categories"}
          options={["All categories",...categories]} onChange={value=>setCategory(value==="All categories"?"":value)}/>}
      </div>}
      {tab===0 && <>
        <ToggleGroup type="single" aria-label="Expiry status" value={filter}
          onValueChange={value=>value && setFilter(value)} className="overflow-x-auto py-5">
          {filters.map(f=><ToggleGroupItem key={f} value={f} className="pill">
            {f} <span>{within.filter(i=>byStatus(i,f)).length}</span>
          </ToggleGroupItem>)}
        </ToggleGroup>
        {visible.length ? <Card className="overflow-hidden">
          <div className="pantry-row heading"><span>Item</span><span>Quantity</span><span>Expiry date</span><span>Status</span></div>
          {visible.map(item=>{
            const days = daysLeft(item,today)
            return <Button variant="ghost" key={item.id} className="pantry-row h-auto rounded-none font-semibold" onClick={()=>edit(item)} aria-label={"Edit "+item.name+", "+amount(item)+", "+status(days)}>
              <span className="flex min-w-0 items-center gap-3">
                <span className="food">{symbol(item.name,item.category)}</span>
                <span className="min-w-0"><strong className="block break-words">{item.name}</strong><small>{item.category}</small></span>
              </span>
              <span className="quantity">{amount(item)}</span>
              <span className="expiry">{format.format(new Date(item.date+"T12:00"))}</span>
              <Badge className="badge" data-status={status(days)}>{days<0?"Expired":days===0?"Today":days===1?"Tomorrow":days+" days"}</Badge>
              <Pencil className="pen" size={16}/>
            </Button>
          })}
        </Card> : <EmptyState title={items.length?"No matching items":"Your pantry is empty"} action={items.length?"Clear filters":"Add your first item"} click={items.length?reset:add}/>}
      </>}
      {tab===1 && <>
        <div className="my-5 flex justify-between"><strong>{selected.length} selected</strong>
          {selected.length>0 && <Button variant="ghost" className="text-primary" onClick={()=>save({selected:[]})}>Clear selection</Button>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {dishes.map(([title,icon,ingredients])=>{
            const active=selected.includes(title)
            return <Button variant="outline" key={title} className="card recipe block h-auto whitespace-normal font-semibold" aria-pressed={active} onClick={()=>save({selected:toggle(selected,title)})}>
              <span className="flex items-center justify-between"><span className="text-4xl">{icon}</span>{active?<Check/>:<Plus/>}</span>
              <strong className="mb-1 mt-4 block text-xl">{title}</strong>
              <span className="text-sm text-[#626d64]">{ingredients.map(([name,q,u])=>name+" "+q+" "+u).join(" · ")}</span>
            </Button>
          })}
        </div>
        {!dishes.length && <EmptyState title="No matching recipes" action="Clear search" click={reset}/>}
      </>}
      {tab===2 && (list.length ? <>
        <p className="mb-4 flex items-center gap-2 text-sm"><Clock3 size={16}/>Unexpired pantry quantities have been subtracted.</p>
        <Card className="divide-y divide-border">
          {list.map(row=>{
            const id=rowKey(row)
            const done=checked.includes(id)
            return <Label className="flex cursor-pointer items-center gap-3 p-4" key={id}>
              <Checkbox checked={done} onCheckedChange={()=>save({checked:toggle(checked,id)})}/>
              <span className="food">{symbol(row.name)}</span>
              <strong className={done?"line-through opacity-50":""}>{row.name}</strong>
              <span className="ml-auto">{amount(row)}</span>
            </Label>
          })}
        </Card>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          {left===0 && <strong>Everything checked off!</strong>}
          <Button variant="outline" onClick={()=>save({checked:[]})} disabled={!checked.length}>Uncheck all</Button>
        </div>
      </> : <EmptyState title={selected.length?"You have all the ingredients":"Pick recipes to build your list"} action="Browse recipes" click={()=>navigate(1)}/>)}
    </main>
    <Dialog open={!!draft} onOpenChange={open=>{if(!open)edit(null)}}>
      {draft && <DialogContent>
        <DialogTitle className="text-2xl font-black">{draft.id==null?"Add item":"Edit item"}</DialogTitle>
        <DialogDescription className="mb-5 text-sm">Use the same ingredient name as the recipe.</DialogDescription>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <IngredientInput value={draft.name} onChange={name=>edit({...draft,name})}/>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="qty">Quantity</Label>
              <Input id="qty" className="control" type="number" step="any" inputMode="decimal" {...field("qty")}/>
            </div>
            <div>
              <Label htmlFor="unit">Unit</Label>
              <Choice id="unit" options={units} value={draft.unit} onChange={unit=>edit({...draft,unit})}/>
            </div>
          </div>
          <div>
            <Label htmlFor="category">Category</Label>
            <Choice id="category" options={categories} value={draft.category} onChange={category=>edit({...draft,category})}/>
          </div>
          <ExpiryPicker value={draft.date} onChange={date=>edit({...draft,date})}/>
          <div className="flex gap-3">
            {draft.id!=null && <Button type="button" variant="destructive" onClick={remove}><Trash2/>Delete</Button>}
            <Button className="flex-1" type="submit">{draft.id==null?"Add to pantry":"Save changes"}</Button>
          </div>
        </form>
      </DialogContent>}
    </Dialog>
  </>
}

function EmptyState({title,action,click}){
  return <Empty className="my-5 bg-white">
    <EmptyMedia><ShoppingBasket size={36}/></EmptyMedia>
    <EmptyTitle>{title}</EmptyTitle>
    <Button onClick={click}>{action}</Button>
  </Empty>
}
