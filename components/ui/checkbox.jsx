"use client"

import { Checkbox as Primitive } from "radix-ui"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

export function Checkbox({ className, ...props }) {
  return <Primitive.Root data-slot="checkbox" className={cn(
    "peer size-5 shrink-0 rounded-md border border-neutral-400 shadow-xs data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground disabled:opacity-50",className
  )} {...props}>
    <Primitive.Indicator className="grid place-items-center"><Check className="size-4"/></Primitive.Indicator>
  </Primitive.Root>
}
