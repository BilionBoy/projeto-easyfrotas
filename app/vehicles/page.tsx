"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Plus, Search, Edit, Trash2, Truck, AlertTriangle, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import MainLayout from "@/components/layout/main-layout"
import DataTable from "@/components/ui/data-table"
import VehicleForm from "@/components/forms/vehicle-form"

export default function VehicleManagement() {
  const [vehicles, setVehicles] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingVehicle, setEditingVehicle] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    loadVehicles()
  }, [])

  const loadVehicles = () => {
    const savedVehicles = localStorage.getItem("frotaeasy_vehicles")
    if (savedVehicles) {
      setVehicles(JSON.parse(savedVehicles))
    }
  }

  const handleDeleteVehicle = (vehicleId: string) => {
    const updatedVehicles = vehicles.filter((vehicle: any) => vehicle.id !== vehicleId)
    localStorage.setItem("frotaeasy_vehicles", JSON.stringify(updatedVehicles))
    setVehicles(updatedVehicles)

    toast({
      title: "Veículo removido!",
      description: "O veículo foi removido com sucesso.",
    })
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { label: "Ativo", class: "status-active" },
      inactive: { label: "Inativo", class: "status-inactive" },
      maintenance: { label: "Manutenção", class: "status-maintenance" },
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.inactive

    return (
      <span className={`px-2 py-1 rounded-full text-white text-xs font-medium ${config.class}`}>{config.label}</span>
    )
  }

  const filteredVehicles = vehicles.filter(
    (vehicle: any) =>
      vehicle.model?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.plate?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.brand?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const columns = [
    { key: "model", label: "Modelo" },
    { key: "brand", label: "Marca" },
    { key: "plate", label: "Placa" },
    { key: "year", label: "Ano" },
    {
      key: "status",
      label: "Status",
      render: (value: string) => getStatusBadge(value),
    },
    { key: "mileage", label: "Quilometragem" },
    {
      key: "actions",
      label: "Ações",
      render: (_: any, vehicle: any) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setEditingVehicle(vehicle)
              setShowForm(true)
            }}
          >
            <Edit className="w-4 h-4" />
          </Button>
          <Button size="sm" variant="destructive" onClick={() => handleDeleteVehicle(vehicle.id)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <MainLayout>
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Gestão de Veículos</h1>
            <p className="text-muted-foreground">Gerencie toda a frota de veículos</p>
          </div>
          <Button
            onClick={() => {
              setEditingVehicle(null)
              setShowForm(true)
            }}
            className="btn-primary"
          >
            <Plus className="w-4 h-4 mr-2" />
            Novo Veículo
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
              placeholder="Buscar por modelo, marca ou placa..."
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
              <Truck className="w-8 h-8 text-primary" />
              <div>
                <p className="text-2xl font-bold text-foreground">{vehicles.length}</p>
                <p className="text-muted-foreground text-sm">Total de Veículos</p>
              </div>
            </div>
          </div>

          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full status-active flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {vehicles.filter((v: any) => v.status === "active").length}
                </p>
                <p className="text-muted-foreground text-sm">Ativos</p>
              </div>
            </div>
          </div>

          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full status-maintenance flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {vehicles.filter((v: any) => v.status === "maintenance").length}
                </p>
                <p className="text-muted-foreground text-sm">Manutenção</p>
              </div>
            </div>
          </div>

          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full status-inactive flex items-center justify-center">
                <Truck className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {vehicles.filter((v: any) => v.status === "inactive").length}
                </p>
                <p className="text-muted-foreground text-sm">Inativos</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <DataTable data={filteredVehicles} columns={columns} emptyMessage="Nenhum veículo encontrado" />
        </motion.div>

        {showForm && (
          <VehicleForm
            vehicle={editingVehicle}
            onClose={() => {
              setShowForm(false)
              setEditingVehicle(null)
            }}
            onSave={() => {
              setShowForm(false)
              setEditingVehicle(null)
              loadVehicles()
            }}
          />
        )}
      </div>
    </MainLayout>
  )
}
