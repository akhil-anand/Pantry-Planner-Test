"use client"

import { useState } from "react"
import { CalendarDays } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { recipes, dateKey } from "./food"

const ingredients = [...new Set(recipes.flatMap(([, , rows])=>rows.map(([name])=>name)))].sort()
const dateFormat = new Intl.DateTimeFormat("en",{dateStyle:"medium"})

export function Choice({ id, label, options, value, onChange, className="control" }) {
  return <Select value={value} onValueChange={onChange}>
    <SelectTrigger id={id} aria-label={label} className={className}>
      <SelectValue/>
    </SelectTrigger>
    <SelectContent>
      {options.map(option=><SelectItem key={option} value={option}>{option}</SelectItem>)}
    </SelectContent>
  </Select>
}

export function IngredientInput({value,onChange}) {
  const query = value.trim().toLowerCase()
  const suggestions = ingredients.filter(name=>name.toLowerCase().includes(query) && name.toLowerCase()!==query)
  return <div>
    <Label htmlFor="item-name">Item name</Label>
    <Input id="item-name" autoFocus autoComplete="off" maxLength={60} className="control"
      placeholder="e.g. Milk" value={value} onChange={event=>onChange(event.target.value)}/>
    {query && suggestions.length>0 && <div role="group" aria-label="Matching ingredients" className="mt-2 flex flex-wrap gap-1">
      {suggestions.slice(0,4).map(name=><Button key={name} type="button" variant="outline"
        className="h-9 rounded-full px-3" onClick={()=>onChange(name)}>{name}</Button>)}
    </div>}
  </div>
}

export function ExpiryPicker({value,onChange}) {
  const [open,setOpen] = useState(false)
  const selected = new Date(value+"T12:00")
  return <div>
    <Label htmlFor="expiry">Expiry date</Label>
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button id="expiry" type="button" variant="outline" className="control justify-start">
          <CalendarDays/>{dateFormat.format(selected)}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" collisionPadding={8} aria-label="Choose expiry date">
        <Calendar mode="single" required autoFocus defaultMonth={selected} selected={selected}
          onSelect={day=>{if(day){onChange(dateKey(day));setOpen(false)}}}/>
      </PopoverContent>
    </Popover>
    <div className="mt-3 flex flex-wrap gap-2">
      {[1,3,7,30].map(n=><Button key={n} type="button" variant="outline" className="pill"
        aria-label={"Expires in "+n+(n===1?" day":" days")} onClick={()=>onChange(dateKey(new Date(),n))}>+{n}d</Button>)}
    </div>
  </div>
}
