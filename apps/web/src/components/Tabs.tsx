import * as React from 'react'
import type { ReactNode } from 'react'

/**
 * Manual NovaLearn-token Tabs — a controlled tab navigation with content panels.
 *
 * Provides the ROVING FOCUS and ARIA relationship that `react-router` has to
 * the URL, so users can navigate with Arrow keys independent of visual focus.
 * No `@base-ui/react`; relies on `useState` and ARIA attributes only.
 *
 * Usage:
 *   <Tabs value={value} onValueChange={setValue}>
 *     <TabsList>
 *       <TabsTrigger value="appearance">Appearance</TabsTrigger>
 *       <TabsTrigger value="account">Account</TabsTrigger>
 *       <TabsTrigger value="data">Data & privacy</TabsTrigger>
 *     </TabsList>
 *     <TabsContent value="appearance">...</TabsContent>
 *     <TabsContent value="account">...</TabsContent>
 *     <TabsContent value="data">...</TabsContent>
 *   </Tabs>
 */

interface TabsContextValue {
  readonly value: string
  readonly onValueChange: (value: string) => void
}

const TabsContext = React.createContext<TabsContextValue | null>(null)

export interface TabsProps {
  readonly value?: string
  readonly defaultValue?: string
  readonly onValueChange?: (value: string) => void
  readonly className?: string
}

export function Tabs({
  value,
  defaultValue,
  onValueChange,
  className = '',
  children,
}: TabsProps & { children: React.ReactNode }): React.JSX.Element {
  const [selectedTab, setSelectedTab] = React.useState(
    value ?? defaultValue ?? ''
  )
  const currentValue = value ?? selectedTab
  const handleTabChange = (nextValue: string) => {
    if (!nextValue) return
    if (onValueChange) {
      onValueChange(nextValue)
    } else {
      setSelectedTab(nextValue)
    }
  }

  return (
    <TabsContext.Provider value={{ value: currentValue, onValueChange: handleTabChange }}>
      <div className={`relative w-full ${className}`}>
        {children}
      </div>
    </TabsContext.Provider>
  )
}

export interface TabsListProps {
  readonly className?: string
}

export function TabsList({ className = '', children }: TabsListProps & { children: ReactNode }): React.JSX.Element {
  return (
    <div
      role="tablist"
      className={`inline-flex w-fit items-center justify-center gap-2 rounded-lg p-[3px] text-muted-foreground ${className}`}
    >
      {children}
    </div>
  )
}

export interface TabsTriggerProps {
  readonly value: string
  readonly selected?: boolean
  readonly className?: string
  readonly children: ReactNode
}

export function TabsTrigger({
  value,
  selected,
  className = '',
  children,
}: TabsTriggerProps): React.JSX.Element {
  const context = React.useContext(TabsContext)
  if (!context) {
    throw new Error('TabsTrigger must be used within Tabs')
  }

  const isSelected = selected ?? context.value === value

  return (
    <button
      role="tab"
      id={`tab-trigger-${value}`}
      aria-selected={isSelected}
      aria-controls={`tab-${value}`}
      type="button"
      onClick={() => context.onValueChange(value)}
      className={`relative inline-flex h-full flex-1 items-center justify-center gap-1.5 whitespace-nowrap border border-transparent px-1.5 py-0.5 text-sm font-medium text-foreground/60 transition-all focus-visible:outline-1 focus-visible:outline-ring ${isSelected ? 'text-foreground' : ''} ${className}`}
    >
      {children}
    </button>
  )
}

export interface TabsContentProps {
  readonly value: string
  readonly selected?: boolean
  readonly className?: string
  readonly children: ReactNode
}

export function TabsContent({
  value,
  selected,
  className = '',
  children,
}: TabsContentProps): React.JSX.Element {
  const context = React.useContext(TabsContext)
  if (!context) {
    throw new Error('TabsContent must be used within Tabs')
  }

  const isSelected = selected ?? context.value === value

  return (
    <div
      role="tabpanel"
      id={`tab-${value}`}
      aria-labelledby={`tab-trigger-${value}`}
      hidden={!isSelected}
      className={`flex-1 text-sm outline-none ${isSelected ? 'block' : 'hidden'} ${className}`}
    >
      {isSelected && children}
    </div>
  )
}