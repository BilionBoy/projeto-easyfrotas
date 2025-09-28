"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Plus, Search, Edit, Trash2, UserCheck, Users, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import MainLayout from "@/components/layout/main-layout"
import DataTable from "@/components/ui/data-table"
import OperatorForm from "@/components/forms/operator-form"

export default function OperatorManagement() {
  const [operators, setOperators] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingOperator, setEditingOperator] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    loadOperators()
  }, [])

  const loadOperators = () => {
    const savedOperators = localStorage.getItem("frotaeasy_operators")
    if (savedOperators) {
      setOperators(JSON.parse(savedOperators))
    }
  }

  const saveOperators = (operatorList: any[]) => {
    localStorage.setItem("frotaeasy_operators", JSON.stringify(operatorList))
    setOperators(operatorList)
  }

  const handleDeleteOperator = (operatorId: string) => {
    const updatedOperators = operators.filter((operator: any) => operator.id !== operatorId)
    saveOperators(updatedOperators)

    toast({
      title: "Operador removido!",
      description: "O operador foi removido com sucesso.",
    })
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { label: "Ativo", class: "status-active" },
      inactive: { label: "Inativo", class: "status-inactive" },
      vacation: { label: "Férias", class: "status-maintenance" },
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.inactive

    return (
      <span className={`px-2 py-1 rounded-full text-white text-xs font-medium ${config.class}`}>{config.label}</span>
    )
  }

  const filteredOperators = operators.filter(
    (operator: any) =>
      operator.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      operator.cpf?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      operator.cnh?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const columns = [
    { key: "name", label: "Nome" },
    { key: "cpf", label: "CPF" },
    { key: "cnh", label: "CNH" },
    { key: "cnhCategory", label: "Categoria CNH" },
    {
      key: "status",
      label: "Status",
      render: (value: string) => getStatusBadge(value),
    },
    { key: "phone", label: "Telefone" },
    {
      key: "actions",
      label: "Ações",
      render: (_: any, operator: any) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setEditingOperator(operator)
              setShowForm(true)
            }}
          >
            <Edit className="w-4 h-4" />
          </Button>
          <Button size="sm" variant="destructive" onClick={() => handleDeleteOperator(operator.id)}>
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
            <h1 className="text-3xl font-bold text-foreground mb-2">Gestão de Operadores</h1>
            <p className="text-muted-foreground">Gerencie motoristas e operadores da frota</p>
          </div>
          <Button
            onClick={() => {
              setEditingOperator(null)
              setShowForm(true)
            }}
            className="btn-primary"
          >
            <Plus className="w-4 h-4 mr-2" />
            Novo Operador
          </Button>
        </motion.div>

        {/* Search Bar */}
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
              placeholder="Buscar por nome, CPF ou CNH..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input w-full pl-10 pr-4 py-3 rounded-lg focus:outline-none"
            />
          </div>
        </motion.div>

        {/* Operator Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-4"
        >
          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <Users className="w-8 h-8 text-primary" />
              <div>
                <p className="text-2xl font-bold text-foreground">{operators.length}</p>
                <p className="text-muted-foreground text-sm">Total de Operadores</p>
              </div>
            </div>
          </div>

          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full status-active flex items-center justify-center">
                <UserCheck className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {operators.filter((o: any) => o.status === "active").length}
                </p>
                <p className="text-muted-foreground text-sm">Ativos</p>
              </div>
            </div>
          </div>

          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full status-maintenance flex items-center justify-center">
                <Clock className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {operators.filter((o: any) => o.status === "vacation").length}
                </p>
                <p className="text-muted-foreground text-sm">Férias</p>
              </div>
            </div>
          </div>

          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full status-inactive flex items-center justify-center">
                <Users className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {operators.filter((o: any) => o.status === "inactive").length}
                </p>
                <p className="text-muted-foreground text-sm">Inativos</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Operators Table */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <DataTable data={filteredOperators} columns={columns} emptyMessage="Nenhum operador encontrado" />
        </motion.div>

        {/* Operator Form */}
        {showForm && (
          <OperatorForm
            operator={editingOperator}
            onClose={() => {
              setShowForm(false)
              setEditingOperator(null)
            }}
            onSave={() => {
              setShowForm(false)
              setEditingOperator(null)
              loadOperators()
            }}
          />
        )}
      </div>
    </MainLayout>
  )
}
