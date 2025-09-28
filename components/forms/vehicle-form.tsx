"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface VehicleFormProps {
  vehicle?: any
  onClose: () => void
  onSave: () => void
}

const VehicleForm: React.FC<VehicleFormProps> = ({ vehicle, onClose, onSave }) => {
  const initialFormData = {
    plate: "",
    model: "",
    type: "Veículos",
    status: "active",
    rentalTypes: [],
    year: "",
    brand: "",
    chassis: "",
    fuelType: "diesel",
    notes: "",
  }

  const [formData, setFormData] = useState(initialFormData)

  useEffect(() => {
    if (vehicle) {
      setFormData({
        plate: vehicle.plate || "",
        model: vehicle.model || "",
        type: vehicle.type || "Veículos",
        status: vehicle.status || "active",
        rentalTypes: vehicle.rentalTypes || [],
        year: vehicle.year || "",
        brand: vehicle.brand || "",
        chassis: vehicle.chassis || "",
        fuelType: vehicle.fuelType || "diesel",
        notes: vehicle.notes || "",
      })
    } else {
      setFormData(initialFormData)
    }
  }, [vehicle])

  const vehicleTypes = [
    { value: "Veículos", label: "Veículos" },
    { value: "Máquinas", label: "Máquinas" },
    { value: "Trator Agrícola", label: "Trator Agrícola" },
  ]

  const rentalTypeOptions = [
    { value: "hourly", label: "Por Hora" },
    { value: "daily", label: "Diária" },
    { value: "weekly", label: "Semanal" },
    { value: "monthly", label: "Mensal" },
    { value: "km", label: "Por KM" },
  ]

  const statusOptions = [
    { value: "active", label: "Ativo" },
    { value: "inactive", label: "Inativo" },
    { value: "maintenance", label: "Manutenção" },
  ]

  const fuelTypes = [
    { value: "diesel", label: "Diesel" },
    { value: "gasoline", label: "Gasolina" },
    { value: "ethanol", label: "Etanol" },
    { value: "electric", label: "Elétrico" },
    { value: "hybrid", label: "Híbrido" },
  ]

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleRentalTypeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = e.target
    setFormData((prev) => {
      const newRentalTypes = checked ? [...prev.rentalTypes, value] : prev.rentalTypes.filter((type) => type !== value)
      return { ...prev, rentalTypes: newRentalTypes }
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const vehicles = JSON.parse(localStorage.getItem("frotaeasy_vehicles") || "[]")
    const newVehicle = {
      ...formData,
      id: vehicle?.id || Date.now().toString(),
      createdAt: vehicle?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    if (vehicle) {
      const index = vehicles.findIndex((v: any) => v.id === vehicle.id)
      if (index !== -1) {
        vehicles[index] = newVehicle
      }
    } else {
      vehicles.push(newVehicle)
    }

    localStorage.setItem("frotaeasy_vehicles", JSON.stringify(vehicles))
    onSave()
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
          <h2 className="text-2xl font-bold text-gray-800">{vehicle ? "Editar Veículo" : "Novo Veículo"}</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tipo *</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {vehicleTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Modelo *</label>
              <input
                type="text"
                name="model"
                value={formData.model}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ex: Hilux, Escavadeira"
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

          {formData.type === "Veículos" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Placa *</label>
                <input
                  type="text"
                  name="plate"
                  value={formData.plate}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="ABC-1234"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Chassi *</label>
                <input
                  type="text"
                  name="chassis"
                  value={formData.chassis}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Número do chassi"
                />
              </div>
            </div>
          )}

          {(formData.type === "Máquinas" || formData.type === "Trator Agrícola") && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Marca *</label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: Caterpillar"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Chassi *</label>
                <input
                  type="text"
                  name="chassis"
                  value={formData.chassis}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Número do chassi"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ano *</label>
                <input
                  type="number"
                  name="year"
                  value={formData.year}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="2023"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Combustível</label>
              <select
                name="fuelType"
                value={formData.fuelType}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {fuelTypes.map((fuel) => (
                  <option key={fuel.value} value={fuel.value}>
                    {fuel.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tipos de Aluguel Disponíveis</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
              {rentalTypeOptions.map((option) => (
                <label
                  key={option.value}
                  className="flex items-center space-x-2 p-2 border rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    value={option.value}
                    checked={formData.rentalTypes.includes(option.value)}
                    onChange={handleRentalTypeChange}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{option.label}</span>
                </label>
              ))}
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
              placeholder="Informações adicionais sobre o veículo..."
            />
          </div>

          <div className="flex space-x-4 pt-4">
            <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
              {vehicle ? "Atualizar" : "Cadastrar"} Veículo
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

export default VehicleForm
