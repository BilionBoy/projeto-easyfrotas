"use client"
import { motion } from "framer-motion"
import type { LucideIcon } from "lucide-react"

interface MetricCardProps {
  title: string
  value: string | number
  change?: string
  icon: LucideIcon
  color: string
}

export default function MetricCard({ title, value, change, icon: Icon, color }: MetricCardProps) {
  return (
    <motion.div whileHover={{ scale: 1.02 }} className="metric-card rounded-xl p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold text-foreground mt-2">{value}</p>
          {change && <p className="text-sm text-muted-foreground mt-1">{change}</p>}
        </div>
        <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </motion.div>
  )
}
