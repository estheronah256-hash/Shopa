import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { LayoutDashboard, Package, User, DollarSign } from 'lucide-react'
import { Button } from '@/components/ui/button'

const sidebarItems = [
  { href: '/shopper', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/shopper/orders', label: 'Available Orders', icon: Package },
  { href: '/shopper/profile', label: 'My Profile', icon: User },
]

export default async function ShopperLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'shopper') {
    redirect('/dashboard')
  }

  return (
    <div className="container px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full md:w-64 flex-shrink-0">
          <nav className="flex md:flex-col gap-2">
            {sidebarItems.map((item) => (
              <Button
                key={item.href}
                variant="ghost"
                className="justify-start flex-1 md:flex-none"
                asChild
              >
                <Link href={item.href}>
                  <item.icon className="h-4 w-4 mr-2" />
                  {item.label}
                </Link>
              </Button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1">{children}</main>
      </div>
    </div>
  )
}
