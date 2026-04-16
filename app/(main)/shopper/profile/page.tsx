import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ShopperProfileForm } from '@/components/shopper-profile-form'
import type { Profile, Shopper } from '@/lib/types'

export const metadata = {
  title: 'Shopper Profile - Shopa',
  description: 'Manage your shopper profile',
}

export default async function ShopperProfilePage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: shopper } = await supabase
    .from('shoppers')
    .select('*')
    .eq('id', user.id)
    .single()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Shopper Profile</h1>
        <p className="text-muted-foreground">
          Manage your shopper information and bio
        </p>
      </div>

      <ShopperProfileForm 
        profile={profile as Profile} 
        shopper={shopper as Shopper}
        email={user.email || ''} 
      />
    </div>
  )
}
