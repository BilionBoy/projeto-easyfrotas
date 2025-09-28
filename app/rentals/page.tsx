"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Plus, Search, Edit, Trash2, FileText, Calendar, Clock, DollarSign } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import MainLayout from "@/components/layout/main-layout"
import DataTable from "@/components/ui/data-table"
import RentalForm from "@/components/forms/rental-form"

export default function RentalManagement() {
  const [rentals, setRentals] = useState([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingRental, setEditingRental] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    loadRentals()
  }, [])

  const loadRentals = () => {
    const savedRentals = localStorage.getItem("frotaeasy_rentals")
    if (savedRentals) {
      setRentals(JSON.parse(savedRentals))
    }
  }

  const handleDeleteRental = (rentalId: string) => {
    const updatedRentals = rentals.filter((rental: any) => rental.id !== rentalId)
    localStorage.setItem("frotaeasy_rentals", JSON.stringify(updatedRentals))
    setRentals(updatedRentals)

    toast({
      title: "Locação removida!",
      description: "A locação foi removida com sucesso.",
    })
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { label: "Ativa", class: "status-active" },
      completed: { label: "Finalizada", class: "bg-gray-500" },
      cancelled: { label: "Cancelada", class: "status-inactive" },
      pending: { label: "Pendente", class: "status-maintenance" },
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending

    return (
      <span className={`px-2 py-1 rounded-full text-white text-xs font-medium ${config.class}`}>{config.label}</span>
    )
  }

  const getRentalTypeBadge = (type: string) => {
    const typeConfig = {
      hourly: { label: "Por Hora", class: "bg-blue-500" },
      daily: { label: "Diária", class: "bg-green-500" },
      weekly: { label: "Semanal", class: "bg-purple-500" },
      monthly: { label: "Mensal", class: "bg-orange-500" },
      km: { label: "Por KM", class: "bg-pink-500" },
    }

    const config = typeConfig[type as keyof typeof typeConfig] || typeConfig.daily

    return (
      <span className={`px-2 py-1 rounded-full text-white text-xs font-medium ${config.class}`}>{config.label}</span>
    )
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value || 0)
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return "-"
    const date = new Date(dateString)
    const userTimezoneOffset = date.getTimezoneOffset() * 60000
    return new Date(date.getTime() + userTimezoneOffset).toLocaleDateString("pt-BR")
  }

  const filteredRentals = rentals.filter(
    (rental: any) =>
      rental.client_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rental.vehicle_model?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rental.operator_name?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const columns = [
    { key: "client_name", label: "Cliente" },
    { key: "vehicle_model", label: "Veículo" },
    { key: "operator_name", label: "Operador" },
    {
      key: "rental_type",
      label: "Tipo",
      render: (value: string) => getRentalTypeBadge(value),
    },
    {
      key: "start_date",
      label: "Início",
      render: (value: string) => formatDate(value),
    },
    {
      key: "end_date",
      label: "Fim",
      render: (value: string) => formatDate(value),
    },
    {
      key: "total_value",
      label: "Valor Total",
      render: (value: number) => formatCurrency(value),
    },
    {
      key: "status",
      label: "Status",
      render: (value: string) => getStatusBadge(value),
    },
    {
      key: "actions",
      label: "Ações",
      render: (_: any, rental: any) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setEditingRental(rental)
              setShowForm(true)
            }}
          >
            <Edit className="w-4 h-4" />
          </Button>
          <Button size="sm" variant="destructive" onClick={() => handleDeleteRental(rental.id)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
  ]

  const totalRevenue = rentals
    .filter((r: any) => r.status === "active" || r.status === "completed")
    .reduce((sum: number, rental: any) => sum + (rental.total_value || 0), 0)

  return (
    <MainLayout>
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Gestão de Locações</h1>
            <p className="text-muted-foreground">Controle todos os contratos de locação</p>
          </div>
          <Button
            onClick={() => {
              setEditingRental(null)
              setShowForm(true)
            }}
            className="btn-primary"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nova Locação
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-effect rounded-2xl p-6"
        >
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar por cliente, veículo ou operador..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input w-full pl-10 pr-4 py-3 rounded-lg focus:outline-none"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-4"
        >
          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <FileText className="w-8 h-8 text-primary" />
              <div>
                <p className="text-2xl font-bold text-foreground">{rentals.length}</p>
                <p className="text-muted-foreground text-sm">Total de Locações</p>
              </div>
            </div>
          </div>

          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full status-active flex items-center justify-center">
                <Calendar className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {rentals.filter((r: any) => r.status === "active").length}
                </p>
                <p className="text-muted-foreground text-sm">Ativas</p>
              </div>
            </div>
          </div>

          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-gray-500 flex items-center justify-center">
                <Clock className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {rentals.filter((r: any) => r.status === "completed").length}
                </p>
                <p className="text-muted-foreground text-sm">Finalizadas</p>
              </div>
            </div>
          </div>

          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <DollarSign className="w-8 h-8 text-green-400" />
              <div>
                <p className="text-xl font-bold text-foreground">{formatCurrency(totalRevenue)}</p>
                <p className="text-muted-foreground text-sm">Receita Total</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <DataTable
            data={filteredRentals}
            columns={columns}
            loading={loading}
            emptyMessage="Nenhuma locação encontrada"
          />
        </motion.div>

        {showForm && (
          <RentalForm
            rental={editingRental}
            onClose={() => {
              setShowForm(false)
              setEditingRental(null)
            }}
            onSave={() => {
              setShowForm(false)
              setEditingRental(null)
              loadRentals()
            }}
          />
        )}
      </div>
    </MainLayout>
  )
}
