"use client"

import { ToggleGroup as Primitive } from "radix-ui"
import { cn } from "@/lib/utils"

export function ToggleGroup({className,...props}) {
  return <Primitive.Root data-slot="toggle-group" className={cn("flex items-center gap-2",className)} {...props}/>
}
export function ToggleGroupItem({className,...props}) {
  return <Primitive.Item data-slot="toggle-group-item" className={cn("inline-flex items-center justify-center gap-1 rounded-xl px-3 py-2 font-bold hover:bg-muted data-[state=on]:bg-primary data-[state=on]:text-white",className)} {...props}/>
}
