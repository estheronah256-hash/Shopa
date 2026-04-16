'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/client'

interface ShopperAvailabilityToggleProps {
  shopperId: string
  initialAvailable: boolean
}

export function ShopperAvailabilityToggle({
  shopperId,
  initialAvailable,
}: ShopperAvailabilityToggleProps) {
  const router = useRouter()
  const [available, setAvailable] = useState(initialAvailable)
  const [loading, setLoading] = useState(false)

  const handleToggle = async (checked: boolean) => {
    setLoading(true)
    setAvailable(checked)

    const supabase = createClient()

    await supabase
      .from('shoppers')
      .update({ is_available: checked })
      .eq('id', shopperId)

    router.refresh()
    setLoading(false)
  }

  return (
    <div className="flex items-center gap-4 p-4 bg-card border border-border rounded-lg">
      <div className="flex items-center gap-2">
        <Switch
          id="availability"
          checked={available}
          onCheckedChange={handleToggle}
          disabled={loading}
        />
        <Label htmlFor="availability" className="cursor-pointer">
          {available ? 'Available' : 'Unavailable'}
        </Label>
      </div>
      <Badge
        variant={available ? 'default' : 'secondary'}
        className={available ? 'bg-green-500 hover:bg-green-600' : ''}
      >
        {available ? 'Online' : 'Offline'}
      </Badge>
    </div>
  )
}
