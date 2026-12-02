import * as React from 'react'
import { MoreHorizontal } from 'lucide-react'
import { Button } from './button'
import { cn } from '@/lib/utils'

interface ActionDropdownProps {
  children: React.ReactNode
  align?: 'left' | 'right'
}

export function ActionDropdown({ children, align = 'right' }: ActionDropdownProps) {
  const [open, setOpen] = React.useState(false)
  const [dropUp, setDropUp] = React.useState(false)
  const [position, setPosition] = React.useState({ top: 0, right: 0, left: 0 })
  const dropdownRef = React.useRef<HTMLDivElement>(null)
  const buttonRef = React.useRef<HTMLButtonElement>(null)

  // Calculate position and flip direction when opened
  React.useEffect(() => {
    if (open && buttonRef.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect()
      const viewportHeight = window.innerHeight
      const spaceBelow = viewportHeight - buttonRect.bottom
      const spaceAbove = buttonRect.top
      
      // Determine if should flip upward
      const shouldDropUp = spaceBelow < 300 && spaceAbove > spaceBelow
      setDropUp(shouldDropUp)
      
      // Calculate position
      const newPosition = {
        top: shouldDropUp 
          ? buttonRect.top - (dropdownRef.current?.offsetHeight || 200) - 8
          : buttonRect.bottom + 4,
        right: align === 'right' 
          ? window.innerWidth - buttonRect.right 
          : 0,
        left: align === 'left' 
          ? buttonRect.left 
          : 0,
      }
      
      setPosition(newPosition)
    }
  }, [open, align])

  // Close on outside click
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        buttonRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }

    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [open])

  // Close on scroll
  React.useEffect(() => {
    const handleScroll = () => {
      if (open) {
        setOpen(false)
      }
    }

    if (open) {
      window.addEventListener('scroll', handleScroll, true)
    }

    return () => {
      window.removeEventListener('scroll', handleScroll, true)
    }
  }, [open])

  return (
    <div className="relative inline-block">
      <Button
        ref={buttonRef}
        variant="ghost"
        className="h-8 w-8 p-0 hover:bg-accent"
        onClick={(e) => {
          e.stopPropagation()
          setOpen(!open)
        }}
      >
        <span className="sr-only">Open menu</span>
        <MoreHorizontal className="h-4 w-4" />
      </Button>

      {open && (
        <div
          ref={dropdownRef}
          className="fixed w-48 bg-[#2D3748] border border-border rounded-md shadow-2xl"
          style={{
            zIndex: 99999,
            top: `${position.top}px`,
            ...(align === 'right' 
              ? { right: `${position.right}px` } 
              : { left: `${position.left}px` }
            ),
          }}
          onClick={() => setOpen(false)}
        >
          <div className="p-1">
            {React.Children.map(children, (child) => {
              if (React.isValidElement(child)) {
                return React.cloneElement(child as React.ReactElement<any>, {
                  onClick: (e: React.MouseEvent) => {
                    const props = (child as React.ReactElement<any>).props
                    if (props.disabled) {
                      e.preventDefault()
                      e.stopPropagation()
                      return
                    }
                    const originalOnClick = props.onClick
                    if (originalOnClick) {
                      originalOnClick(e)
                    }
                    setOpen(false)
                  },
                })
              }
              return child
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export function ActionDropdownLabel({ children }: { children: React.ReactNode }) {
  return <div className="px-2 py-1.5 text-sm font-semibold text-foreground">{children}</div>
}

export type ActionDropdownItemProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'onClick'> & {
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void
  disabled?: boolean
}

export function ActionDropdownItem({
  children,
  onClick,
  className,
  disabled = false,
  ...props
}: ActionDropdownItemProps) {
  return (
    <div
      role="menuitem"
      aria-disabled={disabled || undefined}
      className={cn(
        'relative flex select-none items-center rounded-sm px-2 py-1.5 text-sm text-foreground transition-colors',
        disabled
          ? 'cursor-not-allowed opacity-50'
          : 'cursor-pointer hover:bg-accent hover:text-accent-foreground',
        className
      )}
      onClick={disabled ? undefined : onClick}
      {...props}
    >
      {children}
    </div>
  )
}

export function ActionDropdownSeparator() {
  return <div className="my-1 h-px bg-border" />
}

