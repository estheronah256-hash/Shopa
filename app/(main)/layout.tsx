import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/header'
import { BottomNav } from '@/components/bottom-nav'
import type { Profile } from '@/lib/types'

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  let profile: Profile | null = null
  let cartCount = 0

  if (user) {
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
    
    profile = profileData

    const { count } = await supabase
      .from('cart_items')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
    
    cartCount = count || 0
  }

  return (
    <div className="min-h-screen pb-16 md:pb-0">
      <Header user={user} profile={profile} cartCount={cartCount} />
      <main>{children}</main>
      <BottomNav cartCount={cartCount} />
    </div>
  )
}
