"use client"
import { motion } from "framer-motion"
import { BarChart3 } from "lucide-react"

interface ChartCardProps {
  title: string
  subtitle: string
  type: "line" | "doughnut" | "bar"
}

export default function ChartCard({ title, subtitle, type }: ChartCardProps) {
  return (
    <motion.div whileHover={{ scale: 1.01 }} className="glass-effect rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <BarChart3 className="w-5 h-5 text-muted-foreground" />
      </div>

      <div className="h-64 flex items-center justify-center bg-muted/30 rounded-lg">
        <div className="text-center">
          <BarChart3 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Clique para visualizar gráfico</p>
        </div>
      </div>
    </motion.div>
  )
}
