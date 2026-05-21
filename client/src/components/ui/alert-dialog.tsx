"use client"

import * as React from "react"
import * as DialogPrimitive from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

const AlertDialog = DialogPrimitive.Dialog
const AlertDialogTrigger = DialogPrimitive.DialogTrigger
const AlertDialogPortal = DialogPrimitive.DialogPortal
const AlertDialogOverlay = DialogPrimitive.DialogOverlay

const AlertDialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.DialogContent>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.DialogContent>
>(({ className, ...props }) => (
  <DialogPrimitive.DialogContent
    showCloseButton={false}
    className={cn("sm:max-w-[425px]", className)}
    {...props}
  />
))
AlertDialogContent.displayName = "AlertDialogContent"

const AlertDialogHeader = DialogPrimitive.DialogHeader
const AlertDialogFooter = DialogPrimitive.DialogFooter
const AlertDialogTitle = DialogPrimitive.DialogTitle
const AlertDialogDescription = DialogPrimitive.DialogDescription

const AlertDialogAction = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<"button">
>(({ className, ...props }) => (
  <button
    
    className={cn(
      "inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
      className
    )}
    {...props}
  />
))
AlertDialogAction.displayName = "AlertDialogAction"

const AlertDialogCancel = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<"button">
>(({ className, ...props }) => (
  <button
    
    className={cn(
      "inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
      className
    )}
    {...props}
  />
))
AlertDialogCancel.displayName = "AlertDialogCancel"

export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
}
