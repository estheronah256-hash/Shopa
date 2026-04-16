'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Store, Users, ShoppingCart, User } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BottomNavProps {
  cartCount?: number
}

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/stores', label: 'Stores', icon: Store },
  { href: '/shoppers', label: 'Shoppers', icon: Users },
  { href: '/cart', label: 'Cart', icon: ShoppingCart },
  { href: '/dashboard', label: 'Account', icon: User },
]

export function BottomNav({ cartCount = 0 }: BottomNavProps) {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card md:hidden">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const isActive = pathname === item.href || 
            (item.href !== '/' && pathname.startsWith(item.href))
          const Icon = item.icon
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors',
                isActive 
                  ? 'text-primary' 
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <div className="relative">
                <Icon className="h-5 w-5" />
                {item.label === 'Cart' && cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 h-4 w-4 rounded-full bg-primary text-[10px] text-primary-foreground flex items-center justify-center font-medium">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </div>
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
