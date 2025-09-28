"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Truck, DollarSign, TrendingUp, AlertTriangle, Calendar, Fuel, Clock } from "lucide-react"
import MainLayout from "@/components/layout/main-layout"
import MetricCard from "@/components/ui/metric-card"
import ChartCard from "@/components/ui/chart-card"

export default function Dashboard() {
  const [stats, setStats] = useState({
    activeVehicles: 0,
    monthlyRevenue: 0,
    activeRentals: 0,
    occupancyRate: 0,
    totalVehicles: 0,
  })

  const [recentActivities, setRecentActivities] = useState([])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value || 0)
  }

  useEffect(() => {
    // Simulate loading data from localStorage
    const vehicles = JSON.parse(localStorage.getItem("frotaeasy_vehicles") || "[]")
    const rentals = JSON.parse(localStorage.getItem("frotaeasy_rentals") || "[]")
    const expenses = JSON.parse(localStorage.getItem("frotaeasy_expenses") || "[]")

    const activeVehicles = vehicles.filter((v: any) => v.status === "active").length
    const totalVehicles = vehicles.length
    const activeRentals = rentals.filter((r: any) => r.status === "active").length

    const monthlyRevenue = rentals
      .filter((r: any) => {
        const rentalDate = new Date(r.startDate)
        const today = new Date()
        return rentalDate.getMonth() === today.getMonth() && rentalDate.getFullYear() === today.getFullYear()
      })
      .reduce((sum: number, r: any) => sum + (r.totalValue || 0), 0)

    const occupancyRate = totalVehicles > 0 ? (activeRentals / totalVehicles) * 100 : 0

    setStats({
      activeVehicles,
      monthlyRevenue,
      activeRentals,
      occupancyRate,
      totalVehicles,
    })

    const allActivities = [
      ...rentals.map((r: any) => ({ ...r, type: "rental", date: r.createdAt })),
      ...expenses.map((e: any) => ({ ...e, type: "expense", date: e.createdAt })),
    ].sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())

    const formattedActivities = allActivities
      .slice(0, 4)
      .map((activity: any) => {
        const timeDiff = new Date().getTime() - new Date(activity.date).getTime()
        const hours = Math.floor(timeDiff / (1000 * 60 * 60))
        const minutes = Math.floor(timeDiff / (1000 * 60))
        let timeAgo
        if (hours > 0) {
          timeAgo = `${hours}h atrás`
        } else if (minutes > 0) {
          timeAgo = `${minutes}m atrás`
        } else {
          timeAgo = `agora`
        }

        if (activity.type === "rental") {
          return {
            id: activity.id,
            type: "rental",
            message: `Nova locação: ${activity.vehicleModel} para ${activity.clientName}`,
            time: timeAgo,
          }
        }
        if (activity.type === "expense") {
          return {
            id: activity.id,
            type: "fuel",
            message: `Despesa: ${activity.description} - ${formatCurrency(activity.amount)}`,
            time: timeAgo,
          }
        }
        return null
      })
      .filter(Boolean)

    setRecentActivities(formattedActivities)
  }, [])

  const metrics = [
    {
      title: "Veículos Ativos",
      value: `${stats.activeVehicles} / ${stats.totalVehicles}`,
      change: "",
      icon: Truck,
      color: "from-blue-500 to-blue-600",
    },
    {
      title: "Receita Mensal",
      value: formatCurrency(stats.monthlyRevenue),
      change: "",
      icon: DollarSign,
      color: "from-green-500 to-green-600",
    },
    {
      title: "Locações Ativas",
      value: stats.activeRentals,
      change: "",
      icon: Calendar,
      color: "from-purple-500 to-purple-600",
    },
    {
      title: "Taxa de Ocupação",
      value: `${stats.occupancyRate.toFixed(0)}%`,
      change: "",
      icon: TrendingUp,
      color: "from-orange-500 to-orange-600",
    },
  ]

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "rental":
        return <Calendar className="w-4 h-4 text-primary" />
      case "maintenance":
        return <AlertTriangle className="w-4 h-4 text-orange-400" />
      case "payment":
        return <DollarSign className="w-4 h-4 text-green-400" />
      case "fuel":
        return <Fuel className="w-4 h-4 text-purple-400" />
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />
    }
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
            <p className="text-muted-foreground">Visão geral das operações da frota</p>
          </div>
          <div className="text-right">
            <p className="text-foreground font-semibold">Hoje</p>
            <p className="text-muted-foreground">{new Date().toLocaleDateString("pt-BR")}</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {metrics.map((metric, index) => (
            <motion.div
              key={metric.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <MetricCard {...metric} />
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
            <ChartCard title="Receita vs Despesas" subtitle="Últimos 6 meses" type="line" />
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
            <ChartCard title="Distribuição da Frota" subtitle="Por tipo de veículo" type="doughnut" />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-effect rounded-2xl p-6"
        >
          <h2 className="text-xl font-semibold text-foreground mb-4">Atividades Recentes</h2>
          <div className="space-y-4">
            {recentActivities.map((activity: any, index) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                className="flex items-center space-x-4 p-3 rounded-lg bg-secondary hover:bg-accent transition-all duration-200"
              >
                {getActivityIcon(activity.type)}
                <div className="flex-1">
                  <p className="text-foreground text-sm">{activity.message}</p>
                  <p className="text-muted-foreground text-xs">{activity.time}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </MainLayout>
  )
}
