"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-4" />
        ),
        info: (
          <InfoIcon className="size-4" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4" />
        ),
        error: (
          <OctagonXIcon className="size-4" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--color-garden-surface)",
          "--normal-text": "var(--color-garden-text)",
          "--normal-border": "var(--color-garden-border-subtle)",
          "--border-radius": "var(--radius)",
          "--success-bg": "var(--color-garden-surface)",
          "--success-text": "var(--color-garden-green)",
          "--success-border": "var(--color-garden-border-subtle)",
          "--error-bg": "var(--color-garden-surface)",
          "--error-text": "var(--color-garden-rose)",
          "--error-border": "var(--color-garden-border-subtle)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
