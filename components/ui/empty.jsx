import { cn } from "@/lib/utils"

export function Empty({className,...props}) {
  return <div data-slot="empty" className={cn("grid justify-items-center gap-4 rounded-3xl border border-dashed border-border p-10 text-center",className)} {...props}/>
}
export function EmptyTitle({className,...props}) {
  return <h2 data-slot="empty-title" className={cn("text-xl font-bold",className)} {...props}/>
}
export function EmptyMedia({className,...props}) {
  return <div data-slot="empty-media" className={cn("rounded-2xl bg-muted p-3 text-primary",className)} {...props}/>
}
