"use client"

import type React from "react"
import { useState, useEffect, useCallback } from "react"
import { motion } from "framer-motion"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"

interface RentalFormProps {
  rental?: any
  onClose: () => void
  onSave: () => void
}

const RentalForm: React.FC<RentalFormProps> = ({ rental, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    client_id: rental?.client_id || "",
    client_name: rental?.client_name || "",
    vehicle_id: rental?.vehicle_id || "",
    vehicle_model: rental?.vehicle_model || "",
    operator_id: rental?.operator_id || "",
    operator_name: rental?.operator_name || "",
    rental_type: rental?.rental_type || "daily",
    start_date: rental?.start_date || "",
    end_date: rental?.end_date || "",
    unit_price: rental?.unit_price || "",
    estimated_quantity: rental?.estimated_quantity || "",
    total_value: rental?.total_value || "",
    status: rental?.status || "pending",
    notes: rental?.notes || "",
  })

  const [clients, setClients] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [operators, setOperators] = useState([])
  const { toast } = useToast()

  const loadData = useCallback(async () => {
    // Load from localStorage for now (can be replaced with API calls)
    const savedClients = localStorage.getItem("frotaeasy_clients")
    if (savedClients) {
      setClients(JSON.parse(savedClients))
    }

    const savedVehicles = localStorage.getItem("frotaeasy_vehicles")
    if (savedVehicles) {
      setVehicles(JSON.parse(savedVehicles))
    }

    const savedOperators = localStorage.getItem("frotaeasy_operators")
    if (savedOperators) {
      setOperators(JSON.parse(savedOperators))
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    const calculateTotal = () => {
      const price = Number.parseFloat(formData.unit_price) || 0
      const quantity = Number.parseFloat(formData.estimated_quantity) || 0
      const total = price * quantity

      setFormData((prev) => ({
        ...prev,
        total_value: total.toString(),
      }))
    }
    calculateTotal()
  }, [formData.unit_price, formData.estimated_quantity])

  const rentalTypes = [
    { value: "hourly", label: "Por Hora" },
    { value: "daily", label: "Diária" },
    { value: "weekly", label: "Semanal" },
    { value: "monthly", label: "Mensal" },
    { value: "km", label: "Por KM" },
  ]

  const statusOptions = [
    { value: "pending", label: "Pendente" },
    { value: "active", label: "Ativa" },
    { value: "completed", label: "Finalizada" },
    { value: "cancelled", label: "Cancelada" },
  ]

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleClientChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const clientId = e.target.value
    const selectedClient = clients.find((c: any) => c.id === clientId)

    setFormData((prev) => ({
      ...prev,
      client_id: clientId,
      client_name: selectedClient ? selectedClient.name : "",
    }))
  }

  const handleVehicleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const vehicleId = e.target.value
    const selectedVehicle = vehicles.find((v: any) => v.id === vehicleId)

    setFormData((prev) => ({
      ...prev,
      vehicle_id: vehicleId,
      vehicle_model: selectedVehicle ? `${selectedVehicle.model} (${selectedVehicle.plate || "S/P"})` : "",
    }))
  }

  const handleOperatorChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const operatorId = e.target.value
    const selectedOperator = operators.find((o: any) => o.id === operatorId)

    setFormData((prev) => ({
      ...prev,
      operator_id: operatorId,
      operator_name: selectedOperator ? selectedOperator.name : "",
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.client_id || !formData.vehicle_id) {
      toast({
        title: "⚠️ Campos obrigatórios",
        description: "Cliente e veículo são obrigatórios.",
        duration: 3000,
      })
      return
    }

    const rentals = JSON.parse(localStorage.getItem("frotaeasy_rentals") || "[]")
    const newRental = {
      ...formData,
      id: rental?.id || Date.now().toString(),
      createdAt: rental?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      operator_id: formData.operator_id || null,
    }

    if (rental) {
      const index = rentals.findIndex((r: any) => r.id === rental.id)
      if (index !== -1) {
        rentals[index] = newRental
      }
    } else {
      rentals.push(newRental)
    }

    localStorage.setItem("frotaeasy_rentals", JSON.stringify(rentals))
    onSave()
  }

  const getQuantityLabel = () => {
    switch (formData.rental_type) {
      case "hourly":
        return "Horas Estimadas"
      case "daily":
        return "Dias Estimados"
      case "weekly":
        return "Semanas Estimadas"
      case "monthly":
        return "Meses Estimados"
      case "km":
        return "KM Estimados"
      default:
        return "Quantidade Estimada"
    }
  }

  const getPriceLabel = () => {
    switch (formData.rental_type) {
      case "hourly":
        return "Preço por Hora (R$)"
      case "daily":
        return "Preço por Dia (R$)"
      case "weekly":
        return "Preço por Semana (R$)"
      case "monthly":
        return "Preço por Mês (R$)"
      case "km":
        return "Preço por KM (R$)"
      default:
        return "Preço Unitário (R$)"
    }
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">{rental ? "Editar Locação" : "Nova Locação"}</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cliente *</label>
              <select
                name="client_id"
                value={formData.client_id}
                onChange={handleClientChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Selecione um cliente...</option>
                {clients.map((client: any) => (
                  <option key={client.id} value={client.id}>
                    {client.name} - {client.document}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Veículo *</label>
              <select
                name="vehicle_id"
                value={formData.vehicle_id}
                onChange={handleVehicleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Selecione um veículo...</option>
                {vehicles.map((vehicle: any) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.model} - {vehicle.plate || "S/P"} ({vehicle.type})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Operador</label>
              <select
                name="operator_id"
                value={formData.operator_id}
                onChange={handleOperatorChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Selecione um operador...</option>
                {operators.map((operator: any) => (
                  <option key={operator.id} value={operator.id}>
                    {operator.name} - CNH: {operator.cnhCategory}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Locação *</label>
              <select
                name="rental_type"
                value={formData.rental_type}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {rentalTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Data de Início *</label>
              <input
                type="date"
                name="start_date"
                value={formData.start_date}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Data de Fim</label>
              <input
                type="date"
                name="end_date"
                value={formData.end_date}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{getPriceLabel()} *</label>
              <input
                type="number"
                name="unit_price"
                value={formData.unit_price}
                onChange={handleInputChange}
                required
                step="0.01"
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{getQuantityLabel()}</label>
              <input
                type="number"
                name="estimated_quantity"
                value={formData.estimated_quantity}
                onChange={handleInputChange}
                step="0.01"
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Valor Total (R$)</label>
              <input
                type="number"
                name="total_value"
                value={formData.total_value}
                readOnly
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {statusOptions.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Observações</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Informações adicionais sobre a locação..."
            />
          </div>

          <div className="flex space-x-4 pt-4">
            <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
              {rental ? "Atualizar" : "Cadastrar"} Locação
            </Button>
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              Cancelar
            </Button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

export default RentalForm
