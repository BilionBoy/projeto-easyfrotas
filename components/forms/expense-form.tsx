"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ExpenseFormProps {
  expense?: any
  onSubmit: (data: any) => void
  onCancel: () => void
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({ expense, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    type: expense?.type || "fuel",
    description: expense?.description || "",
    amount: expense?.amount || "",
    date: expense?.date || new Date().toISOString().split("T")[0],
    vehicleId: expense?.vehicleId || "",
    vehicleModel: expense?.vehicleModel || "",
    quantity: expense?.quantity || "",
    unitPrice: expense?.unitPrice || "",
    supplier: expense?.supplier || "",
    notes: expense?.notes || "",
  })

  const [vehicles, setVehicles] = useState([])

  useEffect(() => {
    loadVehicles()
  }, [])

  useEffect(() => {
    if (formData.quantity && formData.unitPrice) {
      const total = Number.parseFloat(formData.quantity) * Number.parseFloat(formData.unitPrice)
      setFormData((prev) => ({
        ...prev,
        amount: total.toFixed(2),
      }))
    }
  }, [formData.quantity, formData.unitPrice])

  const loadVehicles = () => {
    const savedVehicles = localStorage.getItem("frotaeasy_vehicles")
    if (savedVehicles) {
      setVehicles(JSON.parse(savedVehicles))
    }
  }

  const expenseTypes = [
    { value: "fuel", label: "Combustível" },
    { value: "maintenance", label: "Manutenção" },
    { value: "insurance", label: "Seguro" },
    { value: "rental", label: "Aluguel de Terceiros" },
    { value: "other", label: "Outros" },
  ]

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleVehicleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const vehicleId = e.target.value
    const selectedVehicle = vehicles.find((v: any) => v.id.toString() === vehicleId)

    setFormData((prev) => ({
      ...prev,
      vehicleId,
      vehicleModel: selectedVehicle ? `${selectedVehicle.model} (${selectedVehicle.plate})` : "",
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  const getQuantityLabel = () => {
    switch (formData.type) {
      case "fuel":
        return "Litros"
      case "maintenance":
        return "Quantidade"
      case "insurance":
        return "Meses"
      case "rental":
        return "Dias"
      default:
        return "Quantidade"
    }
  }

  const getUnitPriceLabel = () => {
    switch (formData.type) {
      case "fuel":
        return "Preço por Litro (R$)"
      case "maintenance":
        return "Preço Unitário (R$)"
      case "insurance":
        return "Preço Mensal (R$)"
      case "rental":
        return "Preço por Dia (R$)"
      default:
        return "Preço Unitário (R$)"
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">{expense ? "Editar Despesa" : "Nova Despesa"}</h2>
          <Button variant="ghost" size="sm" onClick={onCancel}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Despesa *</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {expenseTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Data *</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Descrição *</label>
              <input
                type="text"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Descreva a despesa..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Veículo</label>
              <select
                name="vehicleId"
                value={formData.vehicleId}
                onChange={handleVehicleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Selecione um veículo...</option>
                {vehicles.map((vehicle: any) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.model} - {vehicle.plate}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Fornecedor</label>
              <input
                type="text"
                name="supplier"
                value={formData.supplier}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Nome do fornecedor"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{getQuantityLabel()}</label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleInputChange}
                step="0.01"
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{getUnitPriceLabel()}</label>
              <input
                type="number"
                name="unitPrice"
                value={formData.unitPrice}
                onChange={handleInputChange}
                step="0.01"
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Valor Total (R$) *</label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleInputChange}
                required
                step="0.01"
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0.00"
              />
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
              placeholder="Informações adicionais sobre a despesa..."
            />
          </div>

          <div className="flex space-x-4 pt-4">
            <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
              {expense ? "Atualizar" : "Cadastrar"} Despesa
            </Button>
            <Button type="button" variant="outline" onClick={onCancel} className="flex-1 bg-transparent">
              Cancelar
            </Button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

export default ExpenseForm
